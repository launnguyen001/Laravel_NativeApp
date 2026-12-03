<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Sku;
use App\Services\SkuOptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function __construct(private SkuOptionService $skuOptions) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->cartPayload($request));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'sku_id' => ['nullable', 'integer', 'exists:skus,id'],
            'sku_option_ids' => ['sometimes', 'array', 'max:20'],
            'sku_option_ids.*' => ['required', 'string', 'distinct'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:99'],
        ]);

        $product = Product::query()->where('is_active', true)->findOrFail($data['product_id']);
        $sku = $this->resolveSku($product, $data['sku_id'] ?? null);
        $selection = $this->skuOptions->resolveSelection($sku, ($data['sku_option_ids'] ?? []) ?: $this->skuOptions->defaultRequiredOptionIds($sku));
        $quantity = (int) ($data['quantity'] ?? 1);
        $cart = $this->cartLines($request);
        $key = $this->lineKey($product->id, $sku->id, $selection['ids']);
        $line = $cart[$key] ?? ['product_id' => $product->id, 'sku_id' => $sku->id, 'sku_option_ids' => $selection['ids'], 'quantity' => 0];
        $line['quantity'] = min(99, $line['quantity'] + $quantity);
        $cart[$key] = $line;
        $request->session()->put('cart', $cart);

        return response()->json(['message' => 'Đã thêm sản phẩm vào giỏ hàng.', ...$this->cartPayload($request)]);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'sku_id' => ['nullable', 'integer', 'exists:skus,id'],
            'sku_option_ids' => ['sometimes', 'array', 'max:20'],
            'sku_option_ids.*' => ['required', 'string', 'distinct'],
            'quantity' => ['required', 'integer', 'min:0', 'max:99'],
        ]);
        $sku = $this->resolveSku($product, $data['sku_id'] ?? null);
        $selection = $this->skuOptions->resolveSelection($sku, ($data['sku_option_ids'] ?? []) ?: $this->skuOptions->defaultRequiredOptionIds($sku));
        $cart = $this->cartLines($request);
        $key = $this->lineKey($product->id, $sku->id, $selection['ids']);

        if ($data['quantity'] === 0) {
            unset($cart[$key]);
        } else {
            $cart[$key] = ['product_id' => $product->id, 'sku_id' => $sku->id, 'sku_option_ids' => $selection['ids'], 'quantity' => (int) $data['quantity']];
        }

        $request->session()->put('cart', $cart);

        return response()->json(['message' => 'Đã cập nhật giỏ hàng.', ...$this->cartPayload($request)]);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'sku_id' => ['nullable', 'integer', 'exists:skus,id'],
            'sku_option_ids' => ['sometimes', 'array', 'max:20'],
            'sku_option_ids.*' => ['required', 'string', 'distinct'],
        ]);
        $sku = $this->resolveSku($product, $data['sku_id'] ?? null);
        $selection = $this->skuOptions->resolveSelection($sku, ($data['sku_option_ids'] ?? []) ?: $this->skuOptions->defaultRequiredOptionIds($sku));
        $cart = $this->cartLines($request);
        unset($cart[$this->lineKey($product->id, $sku->id, $selection['ids'])]);
        $request->session()->put('cart', $cart);

        return response()->json(['message' => 'Đã xóa sản phẩm khỏi giỏ hàng.', ...$this->cartPayload($request)]);
    }

    /** @return array{items:Collection<int, array<string,mixed>>, subtotal:string, count:int} */
    public function cartPayload(Request $request): array
    {
        $lines = collect($this->cartLines($request))->values();
        $products = Product::query()
            ->with(['brand:id,name,slug', 'skus', 'images'])
            ->whereIn('id', $lines->pluck('product_id')->unique())
            ->where('is_active', true)
            ->get()
            ->keyBy('id');

        $items = $lines->map(function (array $line) use ($products): ?array {
            $product = $products->get($line['product_id']);
            if (! $product) {
                return null;
            }

            $sku = $product->skus->firstWhere('id', $line['sku_id'])
                ?? $product->skus->firstWhere('is_default', true);
            if (! $sku) {
                return null;
            }

            $selection = $this->skuOptions->resolveSelection($sku, $line['sku_option_ids'] ?: $this->skuOptions->defaultRequiredOptionIds($sku));

            $quantity = max(1, (int) $line['quantity']);
            $basePrice = (int) ($sku->sale_price ?: $sku->price);
            $unitPrice = (string) ($basePrice + $selection['extend_price']);

            return [
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'sku_id' => $sku->id,
                    'sku' => $sku->sku,
                    'variant' => $sku->specifications ?? [],
                    'sku_option_ids' => $selection['ids'],
                    'selected_options' => $selection['options'],
                    'image' => $product->images->first()?->url,
                    'stock' => $sku->stock,
                    'base_unit_price' => $basePrice,
                    'extend_price' => $selection['extend_price'],
                    'brand' => $product->brand ? ['id' => $product->brand->id, 'name' => $product->brand->name] : null,
                ],
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'line_total' => number_format(((float) $unitPrice) * $quantity, 2, '.', ''),
            ];
        })->filter()->values();

        return [
            'items' => $items,
            'subtotal' => $items->reduce(
                fn ($carry, $item) => number_format((float) $carry + (float) $item['line_total'], 2, '.', ''),
                '0.00'
            ),
            'count' => (int) $items->sum('quantity'),
        ];
    }

    /** @return array<string, array{product_id:int,sku_id:int|null,sku_option_ids:array<int,string>,quantity:int}> */
    private function cartLines(Request $request): array
    {
        $cart = (array) $request->session()->get('cart', []);
        $lines = [];
        foreach ($cart as $key => $value) {
            if (is_array($value)) {
                $productId = (int) ($value['product_id'] ?? 0);
                $skuId = isset($value['sku_id']) ? (int) $value['sku_id'] : null;
                $optionIds = array_values(array_map('strval', $value['sku_option_ids'] ?? []));
                $quantity = (int) ($value['quantity'] ?? 0);
            } else {
                // Migrate product keyed carts created by earlier app versions.
                $productId = (int) $key;
                $skuId = null;
                $optionIds = [];
                $quantity = (int) $value;
            }

            if ($productId > 0 && $quantity > 0) {
                $lineKey = $this->lineKey($productId, $skuId, $optionIds);
                $lines[$lineKey] = ['product_id' => $productId, 'sku_id' => $skuId, 'sku_option_ids' => $optionIds, 'quantity' => $quantity];
            }
        }

        return $lines;
    }

    /** @param array<int, string> $optionIds */
    private function lineKey(int $productId, ?int $skuId, array $optionIds = []): string
    {
        sort($optionIds);

        return $productId.':'.($skuId ?? 'default').':'.implode(',', $optionIds);
    }

    private function resolveSku(Product $product, ?int $skuId): Sku
    {
        $sku = $skuId
            ? $product->skus()->whereKey($skuId)->first()
            : $product->defaultSku;

        if (! $sku) {
            throw ValidationException::withMessages(['sku_id' => 'Biến thể SKU không thuộc sản phẩm này.']);
        }

        return $sku;
    }
}
