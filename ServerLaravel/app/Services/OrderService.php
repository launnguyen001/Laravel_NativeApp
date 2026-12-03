<?php

namespace App\Services;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Sku;
use App\Models\User;
use App\Services\SkuOptionService;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class OrderService
{
    public function __construct(private InventoryService $inventory, private SkuOptionService $skuOptions) {}

    /**
     * @param  array<int, array{product_id:int, sku_id?:int|null, quantity:int}>  $items
     * @param  array<string, string|null>  $customer
     * @param  array<string, mixed>  $options
     */
    public function place(User $user, array $customer, array $items, ?string $idempotencyKey = null, array $options = []): Order
    {
        $idempotencyKey = $this->normalizeIdempotencyKey($idempotencyKey);

        if ($idempotencyKey !== null) {
            $existing = Order::query()
                ->where('user_id', $user->id)
                ->where('idempotency_key', $idempotencyKey)
                ->first();
            if ($existing) {
                return $existing->load(['items.product.images', 'user']);
            }
        }

        $normalized = $this->normalizeItems($items);

        $products = Product::query()
            ->whereIn('id', $normalized->pluck('product_id')->unique())
            ->where('is_active', true)
            ->with('skus')
            ->get()
            ->keyBy('id');

        if ($products->count() !== $normalized->pluck('product_id')->unique()->count()) {
            throw ValidationException::withMessages([
                'items' => 'Một hoặc nhiều sản phẩm không còn khả dụng.',
            ]);
        }

        $normalized = $normalized->map(function (array $item) use ($products): array {
            $product = $products->get($item['product_id']);
            $sku = $item['sku_id']
                ? $product->skus->firstWhere('id', $item['sku_id'])
                : $product->skus->firstWhere('is_default', true);
            if (! $sku) {
                throw ValidationException::withMessages(['items' => 'SKU được chọn không thuộc sản phẩm này.']);
            }
            $item['sku_id'] = (int) $sku->id;
            $selection = $this->skuOptions->resolveSelection($sku, $item['sku_option_ids']);
            $item['sku_option_ids'] = $selection['ids'];
            $item['selected_options'] = $selection['options'];
            $item['extend_price'] = $selection['extend_price'];

            return $item;
        });

        $stockRequirements = $normalized->groupBy(fn ($item) => $item['product_id'].':'.$item['sku_id'])->map(fn ($group) => [
            'product_id' => $group->first()['product_id'],
            'sku_id' => $group->first()['sku_id'],
            'quantity' => $group->sum('quantity'),
        ])->values();

        $reservationId = (string) Str::uuid();
        $reserved = [];

        try {
            foreach ($stockRequirements as $item) {
                /** @var Product $product */
                $product = $products->get($item['product_id']);
                $skuId = $item['sku_id'];
                if (! $skuId) {
                    throw ValidationException::withMessages(['items' => 'Sản phẩm chưa có SKU khả dụng.']);
                }

                try {
                    $reservationIdForSku = $reservationId.':'.$skuId;
                    $reservation = $this->inventory->reserveSku(
                        $product->id,
                        $skuId,
                        $item['quantity'],
                        $reservationIdForSku,
                    );
                    $reserved[] = [
                        'product_id' => $product->id,
                        'sku_id' => $skuId,
                        'quantity' => $item['quantity'],
                        'reservation_id' => $reservation['reservation_id'],
                        'mode' => $reservation['mode'],
                    ];
                } catch (InsufficientStockException $e) {
                    throw ValidationException::withMessages([
                        'stock' => "Sản phẩm {$product->name} không đủ tồn kho.",
                    ]);
                } catch (InvalidQuantityException $e) {
                    throw ValidationException::withMessages([
                        'quantity' => $e->getMessage(),
                    ]);
                }
            }

            $order = DB::transaction(function () use ($user, $customer, $normalized, $reserved, $reservationId, $idempotencyKey, $options) {
                if ($idempotencyKey !== null) {
                    $existing = Order::query()
                        ->where('user_id', $user->id)
                        ->where('idempotency_key', $idempotencyKey)
                        ->lockForUpdate()
                        ->first();
                    if ($existing) {
                        return $existing;
                    }
                }

                $subtotal = '0.00';
                $reservedByProductSku = collect($reserved)->keyBy(fn ($reservation) => $reservation['product_id'].':'.$reservation['sku_id']);

                $order = Order::query()->create([
                    'user_id' => $user->id,
                    'code' => $this->generateCode($reservationId),
                    'idempotency_key' => $idempotencyKey,
                    'reservation_id' => $reservationId,
                    'status' => Order::STATUS_PENDING,
                    'customer_name' => $customer['customer_name'],
                    'customer_email' => $customer['customer_email'],
                    'customer_phone' => $customer['customer_phone'],
                    'shipping_address' => $customer['shipping_address'],
                    'note' => $customer['note'] ?? null,
                    'subtotal' => 0,
                    'shipping_fee' => 0,
                    'total' => 0,
                    'placed_at' => now(),
                ]);

                $decrementedSkuIds = [];
                foreach ($normalized as $item) {
                    $reservation = $reservedByProductSku->get($item['product_id'].':'.$item['sku_id']);
                    if (! $reservation) {
                        throw new InventoryException('Thiếu reservation cho sản phẩm.');
                    }

                    /** @var Product $product */
                    $product = Product::query()->whereKey($item['product_id'])->lockForUpdate()->firstOrFail();
                    $sku = Sku::query()->whereKey($item['sku_id'])->where('product_id', $product->id)->lockForUpdate()->first();
                    if (! $sku) {
                        throw ValidationException::withMessages(['items' => 'Sản phẩm chưa có SKU khả dụng.']);
                    }

                    if (! $product->is_active) {
                        throw ValidationException::withMessages([
                            'items' => "Sản phẩm {$product->name} không còn khả dụng.",
                        ]);
                    }

                    if ($reservation['mode'] === InventoryService::MODE_REDIS && ! in_array($sku->id, $decrementedSkuIds, true)) {
                        $stockQuantity = $normalized->where('product_id', $product->id)->where('sku_id', $sku->id)->sum('quantity');
                        $updated = Sku::query()
                            ->whereKey($sku->id)
                            ->where('stock', '>=', $stockQuantity)
                            ->decrement('stock', $stockQuantity);

                        if ($updated < 1) {
                            throw ValidationException::withMessages([
                                'stock' => "Sản phẩm {$product->name} không đủ tồn kho.",
                            ]);
                        }
                        $decrementedSkuIds[] = $sku->id;
                    }

                    $unitPrice = (string) ((int) ($sku->sale_price ?: $sku->price) + $item['extend_price']);
                    $lineTotal = number_format(((float) $unitPrice) * $item['quantity'], 2, '.', '');
                    $subtotal = number_format(((float) $subtotal) + ((float) $lineTotal), 2, '.', '');

                    OrderItem::query()->create([
                        'order_id' => $order->id,
                        'product_id' => $product->id,
                        'sku_id' => $sku->id,
                        'product_name' => $product->name,
                        'product_sku' => $sku->sku,
                        'sku_option_ids' => $item['sku_option_ids'],
                        'selected_options' => $item['selected_options'],
                        'unit_price' => $unitPrice,
                        'quantity' => $item['quantity'],
                        'line_total' => $lineTotal,
                    ]);
                }

                $subtotalValue = (float) $subtotal;
                $coupon = null;
                $couponCode = strtoupper(trim((string) ($options['coupon_code'] ?? '')));

                if ($couponCode !== '') {
                    $coupon = Coupon::query()->where('code', $couponCode)->lockForUpdate()->first();

                    if (! $coupon || ! $coupon->isUsable()) {
                        throw ValidationException::withMessages([
                            'coupon_code' => 'Mã giảm giá không khả dụng.',
                        ]);
                    }

                    if ($subtotalValue < (float) $coupon->min_spend) {
                        throw ValidationException::withMessages([
                            'coupon_code' => 'Giá trị đơn hàng chưa đạt mức tối thiểu để dùng mã giảm giá.',
                        ]);
                    }
                }

                $discount = $coupon?->type === Coupon::TYPE_SHIPPING
                    ? 0.0
                    : (float) ($coupon?->discountFor($subtotalValue) ?? 0.0);

                $shippingMethod = (string) ($options['shipping_method'] ?? 'standard');
                $shipping = $this->shippingFee($shippingMethod, $subtotalValue);

                if ($coupon?->type === Coupon::TYPE_SHIPPING) {
                    $shipping = 0.0;
                }

                $tax = round(max(0, $subtotalValue - $discount) * 0.08);
                $total = round(max(0, $subtotalValue - $discount + $shipping + $tax));

                $order->update([
                    'subtotal' => number_format($subtotalValue, 2, '.', ''),
                    'discount' => number_format($discount, 2, '.', ''),
                    'shipping_fee' => number_format($shipping, 2, '.', ''),
                    'tax' => number_format($tax, 2, '.', ''),
                    'total' => number_format($total, 2, '.', ''),
                    'shipping_method' => $shippingMethod,
                    'payment_label' => $options['payment_label'] ?? null,
                    'address_snapshot' => $options['address_snapshot'] ?? null,
                ]);

                if ($coupon) {
                    $coupon->increment('used_count');
                }

                return $order;
            }, 3);

            if ($order->reservation_id !== $reservationId) {
                $this->releaseReservations($reserved);

                return $order->load(['items.product.images', 'user']);
            }

            foreach ($reserved as $reservation) {
                $this->inventory->confirmSku($reservation['reservation_id'], $reservation['product_id'], $reservation['sku_id']);
            }

            return $order->load(['items.product.images', 'user']);
        } catch (QueryException $e) {
            $this->releaseReservations($reserved);
            if ($idempotencyKey !== null && $this->isUniqueViolation($e)) {
                $existing = Order::query()
                    ->where('user_id', $user->id)
                    ->where('idempotency_key', $idempotencyKey)
                    ->first();
                if ($existing) {
                    return $existing->load(['items.product.images', 'user']);
                }
            }
            throw $e;
        } catch (Throwable $e) {
            $this->releaseReservations($reserved);
            throw $e;
        }
    }

    public function transition(Order $order, string $status, ?User $actor = null): Order
    {
        $this->assertTransitionAllowed($order, $status, $actor);

        $updated = DB::transaction(function () use ($order, $status, $actor) {
            $order = Order::query()->whereKey($order->id)->lockForUpdate()->with('items')->firstOrFail();

            $this->assertTransitionAllowed($order, $status, $actor);

            if ($status === Order::STATUS_CONFIRMED && $order->confirmed_at === null) {
                $order->confirmed_at = now();
            }

            if ($status === Order::STATUS_SHIPPING && $order->shipping_at === null) {
                $order->shipping_at = now();
            }

            if ($status === Order::STATUS_DELIVERED && $order->delivered_at === null) {
                $order->delivered_at = now();
            }

            if ($status === Order::STATUS_CANCELLED) {
                if ($order->stock_restored_at === null) {
                    foreach ($order->items as $item) {
                        $product = Product::query()->whereKey($item->product_id)->lockForUpdate()->first();
                        if ($product) {
                            $skuQuery = Sku::query()->where('product_id', $product->id);
                            $item->sku_id ? $skuQuery->whereKey($item->sku_id) : $skuQuery->where('is_default', true);
                            $skuQuery->increment('stock', $item->quantity);
                        }
                    }
                    $order->stock_restored_at = now();
                }
                $order->cancelled_at = now();
            }

            $order->status = $status;
            $order->save();

            return $order->fresh(['items.product.images', 'user']);
        }, 3);

        return $updated->loadMissing(['items.product.images', 'user']);
    }

    private function assertTransitionAllowed(Order $order, string $status, ?User $actor): void
    {
        if ($status === Order::STATUS_CANCELLED && $order->status === Order::STATUS_CANCELLED) {
            return;
        }

        if ($actor && ! $actor->is_admin) {
            if ($order->user_id !== $actor->id) {
                throw ValidationException::withMessages([
                    'status' => 'Bạn không có quyền thao tác trên đơn hàng này.',
                ]);
            }

            if ($status !== Order::STATUS_CANCELLED) {
                throw ValidationException::withMessages([
                    'status' => 'Bạn không có quyền cập nhật trạng thái này.',
                ]);
            }

            if (! $order->canBeCancelledByCustomer()) {
                throw ValidationException::withMessages([
                    'status' => 'Đơn đã được xác nhận hoặc đang xử lý, vui lòng liên hệ hỗ trợ để hủy.',
                ]);
            }

            return;
        }

        if (! $order->canTransitionTo($status)) {
            throw ValidationException::withMessages([
                'status' => "Không thể chuyển trạng thái từ {$order->status} sang {$status}.",
            ]);
        }
    }

    /**
     * @param  array<int, array{product_id:int, quantity:int}>  $items
     * @return Collection<int, array{product_id:int, quantity:int}>
     */
    private function normalizeItems(array $items)
    {
        $normalized = collect($items)
            ->map(function ($item) {
                $productId = (int) ($item['product_id'] ?? 0);
                $skuId = isset($item['sku_id']) ? (int) $item['sku_id'] : null;
                $quantity = (int) ($item['quantity'] ?? 0);

                $rawOptionIds = $item['sku_option_ids'] ?? [];
                $optionIds = is_array($rawOptionIds) ? array_values(array_unique(array_map('strval', $rawOptionIds))) : [];
                sort($optionIds);
                return ['product_id' => $productId, 'sku_id' => $skuId, 'sku_option_ids' => $optionIds, 'quantity' => $quantity];
            })
            ->filter(fn ($item) => $item['product_id'] > 0)
            ->groupBy(fn ($item) => $item['product_id'].':'.($item['sku_id'] ?? 'default').':'.implode(',', $item['sku_option_ids']))
            ->map(fn ($group) => [
                'product_id' => (int) $group->first()['product_id'],
                'sku_id' => $group->first()['sku_id'],
                'quantity' => (int) $group->sum('quantity'),
                'sku_option_ids' => $group->first()['sku_option_ids'],
            ])
            ->values();

        if ($normalized->isEmpty()) {
            throw ValidationException::withMessages([
                'items' => 'Vui lòng chọn ít nhất một sản phẩm.',
            ]);
        }

        foreach ($normalized as $item) {
            if ($item['quantity'] <= 0) {
                throw ValidationException::withMessages([
                    'quantity' => 'Số lượng sản phẩm phải lớn hơn 0.',
                ]);
            }
        }

        return $normalized;
    }

    /**
     * @param  array<int, array{product_id:int,quantity:int,reservation_id:string,mode:string}>  $reserved
     */
    private function releaseReservations(array $reserved): void
    {
        foreach (array_reverse($reserved) as $reservation) {
            try {
                $this->inventory->releaseSku(
                    $reservation['product_id'],
                    $reservation['sku_id'],
                    $reservation['quantity'],
                    $reservation['reservation_id']
                );
            } catch (Throwable $e) {
                report($e);
            }
        }
    }

    private function normalizeIdempotencyKey(?string $key): ?string
    {
        if ($key === null) {
            return null;
        }

        $key = trim($key);

        return $key === '' ? null : Str::limit($key, 100, '');
    }

    private function isUniqueViolation(QueryException $e): bool
    {
        return in_array((string) $e->getCode(), ['23000', '23505'], true);
    }

    private function shippingFee(string $method, float $subtotal): float
    {
        return match ($method) {
            'express' => 60000.0,
            'pickup' => 0.0,
            default => $subtotal >= 2000000 ? 0.0 : 30000.0,
        };
    }

    private function generateCode(string $reservationId): string
    {
        return 'ORD-'.now()->format('YmdHis').'-'.Str::upper(substr(str_replace('-', '', $reservationId), 0, 6));
    }
}
