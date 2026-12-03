<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $products = Product::query()->with('defaultSku')->get()->keyBy('slug');
        $users = User::query()->get()->keyBy('email');
        $test = $users->get('test@example.com');
        $mia = $users->get('mia@example.com') ?? $test;
        $liam = $users->get('liam@example.com') ?? $test;

        if (! $test) {
            return;
        }

        $orders = [
            ['user' => $test, 'code' => 'ORD-1042', 'status' => Order::STATUS_SHIPPING, 'days' => 2, 'payment' => 'Visa •••• 4242', 'items' => [['pulsebuds-pro-anc', 1], ['nimbus-tablet-air-11', 1]]],
            ['user' => $test, 'code' => 'ORD-1039', 'status' => Order::STATUS_DELIVERED, 'days' => 9, 'payment' => 'Mastercard •••• 8821', 'items' => [['pulsebuds-pro-anc', 1]]],
            ['user' => $test, 'code' => 'ORD-1031', 'status' => Order::STATUS_DELIVERED, 'days' => 28, 'payment' => 'Visa •••• 4242', 'items' => [['aurora-laptop-pro-14', 1], ['nimbus-tablet-air-11', 1]]],
            ['user' => $test, 'code' => 'ORD-1027', 'status' => Order::STATUS_CANCELLED, 'days' => 41, 'payment' => 'Visa •••• 4242', 'items' => [['vertex-4k-monitor-27', 1]]],
            ['user' => $mia, 'code' => 'ORD-1044', 'status' => Order::STATUS_CONFIRMED, 'days' => 0.3, 'payment' => 'Visa •••• 1904', 'items' => [['chrono-fit-watch-s3', 1], ['pixel-9-pro-demo', 1]]],
            ['user' => $liam, 'code' => 'ORD-1045', 'status' => Order::STATUS_PENDING, 'days' => 0.05, 'payment' => 'Apple Pay', 'items' => [['playstation-5-slim-demo', 1]]],
        ];

        foreach ($orders as $entry) {
            /** @var User $user */
            $user = $entry['user'];
            $placedAt = now()->subDays($entry['days']);
            $status = $entry['status'];

            $items = [];
            $subtotal = 0.0;

            foreach ($entry['items'] as [$slug, $quantity]) {
                /** @var Product|null $product */
                $product = $products->get($slug);
                $sku = $product?->defaultSku;

                if (! $product || ! $sku) {
                    continue;
                }

                $unitPrice = (float) ($sku->sale_price ?: $sku->price);
                $lineTotal = round($unitPrice * $quantity, 2);
                $subtotal += $lineTotal;

                $items[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'product_sku' => $sku->sku,
                    'unit_price' => $unitPrice,
                    'quantity' => $quantity,
                    'line_total' => $lineTotal,
                ];
            }

            if ($items === []) {
                continue;
            }

            $subtotal = round($subtotal, 2);
            $shipping = $subtotal >= 2000000 ? 0.0 : 30000.0;
            $tax = round($subtotal * 0.08, 2);
            $total = round($subtotal + $shipping + $tax, 2);

            $confirmedAt = in_array($status, [Order::STATUS_CONFIRMED, Order::STATUS_SHIPPING, Order::STATUS_DELIVERED], true)
                ? $placedAt->copy()->addHours(3)
                : null;
            $shippingAt = in_array($status, [Order::STATUS_SHIPPING, Order::STATUS_DELIVERED], true)
                ? $placedAt->copy()->addDay()
                : null;
            $deliveredAt = $status === Order::STATUS_DELIVERED
                ? $placedAt->copy()->addDays(3)
                : null;
            $cancelledAt = $status === Order::STATUS_CANCELLED
                ? $placedAt->copy()->addHours(2)
                : null;

            $order = Order::query()->updateOrCreate(
                ['code' => $entry['code']],
                [
                    'user_id' => $user->id,
                    'status' => $status,
                    'customer_name' => $user->name,
                    'customer_email' => $user->email,
                    'customer_phone' => $user->phone ?? '+1 415 555 0100',
                    'shipping_address' => '1280 Market Street, San Francisco, CA 94102',
                    'note' => null,
                    'subtotal' => $subtotal,
                    'discount' => 0,
                    'shipping_fee' => $shipping,
                    'tax' => $tax,
                    'total' => $total,
                    'shipping_method' => 'standard',
                    'payment_label' => $entry['payment'],
                    'address_snapshot' => [
                        'label' => 'Home',
                        'name' => $user->name,
                        'phone' => $user->phone ?? '+1 415 555 0100',
                        'line1' => '1280 Market Street',
                        'line2' => 'Apt 4B',
                        'city' => 'San Francisco',
                        'state' => 'CA',
                        'zip' => '94102',
                        'country' => 'United States',
                    ],
                    'placed_at' => $placedAt,
                    'confirmed_at' => $confirmedAt,
                    'shipping_at' => $shippingAt,
                    'delivered_at' => $deliveredAt,
                    'cancelled_at' => $cancelledAt,
                    'stock_restored_at' => $cancelledAt,
                ],
            );

            $order->items()->delete();
            $order->items()->createMany($items);
        }
    }
}
