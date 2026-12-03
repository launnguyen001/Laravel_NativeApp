<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Concerns\NormalizesVndPrices;
use App\Http\Resources\SkuResource;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Sku;
use App\Services\SkuOptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SkuController extends Controller
{
    use NormalizesVndPrices;

    /**
     * Liệt kê tất cả SKU (biến thể) của một sản phẩm.
     */
    public function index(Request $request, Product $product): AnonymousResourceCollection
    {
        $skus = $product->skus()
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->get();

        return SkuResource::collection($skus);
    }

    /**
     * Xem chi tiết một biến thể SKU.
     */
    public function show(Product $product, Sku $sku): SkuResource
    {
        abort_unless($sku->product_id === $product->id, 404);

        return SkuResource::make($sku);
    }

    /**
     * Thêm một biến thể SKU mới cho sản phẩm.
     */
    public function store(Request $request, Product $product, SkuOptionService $skuOptions): JsonResponse
    {
        $this->normalizeVndPrices($request);
        $data = $request->validate([
            'sku' => ['required', 'string', 'max:100', Rule::unique('skus', 'sku')],
            'specifications' => ['nullable', 'array'],
            'specifications.*' => ['string', 'max:1000'],
            'price' => ['required', 'integer', 'min:0'],
            'sale_price' => ['nullable', 'integer', 'min:0', 'lte:price'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'is_default' => ['sometimes', 'boolean'],
            'options' => ['sometimes', 'array', 'max:50'],
            'options.*.group_label' => ['required_with:options', 'string', 'max:80'],
            'options.*.value' => ['required_with:options', 'string', 'max:120'],
            'options.*.extend_price' => ['sometimes', 'integer', 'min:0'],
            'options.*.is_required' => ['sometimes', 'boolean'],
        ]);

        $sku = DB::transaction(function () use ($data, $product): Sku {
            if (filter_var($data['is_default'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                $product->skus()->update(['is_default' => false]);
            }

            return $product->skus()->create([
                'sku' => $data['sku'],
                'specifications' => $data['specifications'] ?? null,
                'price' => $data['price'],
                'sale_price' => $data['sale_price'] ?? null,
                'stock' => (int) ($data['stock'] ?? 0),
                'is_default' => filter_var($data['is_default'] ?? false, FILTER_VALIDATE_BOOLEAN),
            ]);
        });

        if (array_key_exists('options', $data)) {
            $skuOptions->syncForSku($sku, $data['options']);
            $sku->loadMissing('product');
        }

        return SkuResource::make($sku->fresh())
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Cập nhật một biến thể SKU.
     */
    public function update(Request $request, Product $product, Sku $sku, SkuOptionService $skuOptions): JsonResponse
    {
        abort_unless($sku->product_id === $product->id, 404);
        $this->normalizeVndPrices($request);

        $salePriceRule = $request->has('price')
            ? ['nullable', 'integer', 'min:0', 'lte:price']
            : ['nullable', 'integer', 'min:0', 'lte:'.$sku->price];

        $data = $request->validate([
            'sku' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('skus', 'sku')->ignore($sku)],
            'specifications' => ['sometimes', 'nullable', 'array'],
            'specifications.*' => ['string', 'max:1000'],
            'price' => ['sometimes', 'required', 'integer', 'min:0'],
            'sale_price' => $salePriceRule,
            'stock' => ['sometimes', 'integer', 'min:0'],
            'is_default' => ['sometimes', 'boolean'],
            'options' => ['sometimes', 'array', 'max:50'],
            'options.*.group_label' => ['required_with:options', 'string', 'max:80'],
            'options.*.value' => ['required_with:options', 'string', 'max:120'],
            'options.*.extend_price' => ['sometimes', 'integer', 'min:0'],
            'options.*.is_required' => ['sometimes', 'boolean'],
        ]);

        $options = $data['options'] ?? null;
        unset($data['options']);

        DB::transaction(function () use ($data, $product, $sku): void {
            if (array_key_exists('is_default', $data) && $sku->is_default && ! filter_var($data['is_default'], FILTER_VALIDATE_BOOLEAN)) {
                // Không cho bỏ trạng thái default của SKU duy nhất.
                $otherDefault = $product->skus()->where('is_default', true)->whereKeyNot($sku->id)->exists();
                if (! $otherDefault) {
                    unset($data['is_default']);
                }
            }

            if (array_key_exists('is_default', $data) && filter_var($data['is_default'], FILTER_VALIDATE_BOOLEAN) && ! $sku->is_default) {
                $product->skus()->whereKeyNot($sku->id)->update(['is_default' => false]);
            }

            $sku->update($data);
        });

        if ($options !== null) {
            $skuOptions->syncForSku($sku, $options);
        }

        return response()->json(SkuResource::make($sku->fresh()));
    }

    /**
     * Xóa một biến thể SKU.
     */
    public function destroy(Product $product, Sku $sku, SkuOptionService $skuOptions): JsonResponse
    {
        abort_unless($sku->product_id === $product->id, 404);

        if ($sku->is_default) {
            return response()->json([
                'message' => 'Không thể xóa SKU mặc định. Hãy đặt một SKU khác làm mặc định trước.',
            ], 409);
        }

        if (OrderItem::query()->where('sku_id', $sku->id)->exists()) {
            return response()->json([
                'message' => 'Không thể xóa SKU đã được dùng trong đơn hàng.',
            ], 409);
        }

        $skuOptions->forgetForSku($sku);
        $sku->delete();

        return response()->json(null, 204);
    }
}
