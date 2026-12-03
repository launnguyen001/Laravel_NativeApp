<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Sku;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->only(['q', 'brand_id', 'category_id', 'is_active', 'sort', 'per_page']);
        $sort = in_array($filters['sort'] ?? 'latest', ['latest', 'oldest', 'price_asc', 'price_desc', 'name_asc', 'name_desc', 'stock_asc', 'stock_desc'], true)
            ? ($filters['sort'] ?? 'latest')
            : 'latest';
        $perPage = min(50, max(1, (int) ($filters['per_page'] ?? 15)));

        $products = Product::query()
            ->with(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images'])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->when($filters['q'] ?? null, function ($query, $q) {
                $query->where(function ($inner) use ($q) {
                    $inner->where('name', 'like', "%{$q}%")
                        ->orWhereHas('skus', fn ($skuQuery) => $skuQuery->where('sku', 'like', "%{$q}%"))
                        ->orWhere('description', 'like', "%{$q}%");
                });
            })
            ->when($filters['brand_id'] ?? null, fn ($q, $v) => $q->where('brand_id', $v))
            ->when($filters['category_id'] ?? null, fn ($q, $v) => $q->where('category_id', $v))
            ->when(isset($filters['is_active']) && $filters['is_active'] !== '', fn ($q) => $q->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN)))
            ->when(true, function ($query) use ($sort) {
                return match ($sort) {
                    'oldest' => $query->oldest()->orderBy('id'),
                    'price_asc' => $query->orderBy(Sku::query()->select('price')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    'price_desc' => $query->orderByDesc(Sku::query()->select('price')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    'name_asc' => $query->orderBy('name')->orderByDesc('id'),
                    'name_desc' => $query->orderByDesc('name')->orderByDesc('id'),
                    'stock_asc' => $query->orderBy(Sku::query()->select('stock')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    'stock_desc' => $query->orderByDesc(Sku::query()->select('stock')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    default => $query->latest()->orderByDesc('id'),
                };
            })
            ->paginate($perPage)
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function trash(Request $request): AnonymousResourceCollection
    {
        $perPage = min(50, max(1, (int) ($request->query('per_page', 15))));
        $products = Product::onlyTrashed()
            ->with([
                'brand' => fn ($query) => $query->withTrashed()->select('id', 'name', 'slug'),
                'category' => fn ($query) => $query->withTrashed()->select('id', 'name', 'slug'),
                'defaultSku', 'skus', 'images',
            ])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->latest('deleted_at')
            ->paginate($perPage)
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        try {
            $data = $this->resolveCatalogNames($request->validated());
            $skuData = array_intersect_key($data, array_flip(['sku', 'specifications', 'price', 'sale_price', 'stock']));
            unset($data['sku'], $data['specifications'], $data['price'], $data['sale_price'], $data['stock'], $data['images'], $data['remove_image_ids']);

            $product = DB::transaction(function () use ($data, $skuData, $request): Product {
                $product = Product::query()->create($data);
                $product->skus()->create([...$skuData, 'is_default' => true]);
                $this->storeImages($product, $request->file('images', []));

                return $product;
            });
        } catch (QueryException $exception) {
            if ($this->isForeignKeyConstraintViolation($exception)) {
                return response()->json([
                    'message' => 'Không thể tạo sản phẩm vì thương hiệu hoặc danh mục không hợp lệ hoặc đã bị ràng buộc dữ liệu.',
                ], 409);
            }

            throw $exception;
        }

        $product->load(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images']);
        $product->loadCount('reviews');
        $product->loadAvg('reviews', 'rating');

        return ProductResource::make($product)
            ->response()
            ->setStatusCode(201);
    }

    public function show(Product $product): ProductResource
    {
        $product->load(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images']);
        $product->loadCount('reviews');
        $product->loadAvg('reviews', 'rating');

        return ProductResource::make($product);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse|ProductResource
    {
        try {
            $data = $this->resolveCatalogNames($request->validated(), $product);
            $skuData = array_intersect_key($data, array_flip(['sku', 'specifications', 'price', 'sale_price', 'stock']));
            unset($data['sku'], $data['specifications'], $data['price'], $data['sale_price'], $data['stock'], $data['images'], $data['remove_image_ids']);

            DB::transaction(function () use ($data, $skuData, $request, $product): void {
                $product->update($data);
                if ($skuData !== []) {
                    $product->defaultSku()->firstOrFail()->update($skuData);
                }
                foreach ($request->validated('remove_image_ids', []) as $imageId) {
                    $image = $product->images()->whereKey($imageId)->first();
                    if ($image) {
                        Storage::disk($image->disk)->delete($image->path);
                        $image->delete();
                    }
                }
                $this->storeImages($product, $request->file('images', []));
            });
        } catch (QueryException $exception) {
            if ($this->isForeignKeyConstraintViolation($exception)) {
                return response()->json([
                    'message' => 'Không thể cập nhật sản phẩm vì thương hiệu hoặc danh mục không hợp lệ hoặc đã bị ràng buộc dữ liệu.',
                ], 409);
            }

            throw $exception;
        }

        $product->load(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images']);
        $product->loadCount('reviews');
        $product->loadAvg('reviews', 'rating');

        return ProductResource::make($product);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json(null, 204);
    }

    public function restore(Product $product): ProductResource
    {
        $product->restore();
        $product->load(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images']);

        return ProductResource::make($product);
    }

    public function forceDelete(Product $product): JsonResponse
    {
        foreach ($product->images as $image) {
            Storage::disk($image->disk)->delete($image->path);
        }
        $product->forceDelete();

        return response()->json(null, 204);
    }

    public function destroyImage(Product $product, ProductImage $image): JsonResponse
    {
        abort_unless($image->product_id === $product->id, 404);
        Storage::disk($image->disk)->delete($image->path);
        $image->delete();

        return response()->json(null, 204);
    }

    private function isForeignKeyConstraintViolation(QueryException $exception): bool
    {
        return in_array((string) $exception->getCode(), ['23000', '23503'], true);
    }

    /** @param array<int, UploadedFile> $images */
    private function storeImages(Product $product, array $images): void
    {
        $sortOrder = (int) $product->images()->max('sort_order') + 1;
        foreach ($images as $image) {
            $path = $image->storePublicly('products/'.$product->id, 'public');
            if ($path === false) {
                throw new \RuntimeException('Không thể lưu ảnh sản phẩm.');
            }
            $product->images()->create([
                'path' => $path,
                'disk' => 'public',
                'alt_text' => pathinfo($image->getClientOriginalName(), PATHINFO_FILENAME) ?: $product->name,
                'sort_order' => $sortOrder++,
            ]);
        }
    }

    /**
     * Cho phép client gửi tên thương hiệu/danh mục thay vì id.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function resolveCatalogNames(array $data, ?Product $product = null): array
    {
        if (empty($data['brand_id']) && ! empty($data['brand'])) {
            $data['brand_id'] = Brand::query()->firstOrCreate(
                ['slug' => Str::slug($data['brand'])],
                ['name' => $data['brand'], 'is_active' => true],
            )->id;
        }

        if (empty($data['category_id']) && ! empty($data['category'])) {
            $data['category_id'] = Category::query()->firstOrCreate(
                ['slug' => Str::slug($data['category'])],
                ['name' => $data['category'], 'is_active' => true],
            )->id;
        }

        unset($data['brand'], $data['category']);

        return $data;
    }
}
