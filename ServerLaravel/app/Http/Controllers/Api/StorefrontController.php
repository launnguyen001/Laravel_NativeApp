<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Sku;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function home(Request $request): JsonResponse
    {
        $filters = $request->only(['q', 'brand', 'category', 'min_price', 'max_price', 'min_rating', 'on_sale', 'sort', 'per_page']);
        $sort = $filters['sort'] ?? 'latest';
        $allowedSorts = ['latest', 'price_asc', 'price_desc', 'name_asc', 'popular', 'rating', 'discount'];
        $sort = in_array($sort, $allowedSorts, true) ? $sort : 'latest';
        $perPage = min(48, max(1, (int) ($filters['per_page'] ?? 12)));

        $products = Product::query()
            ->with(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'images'])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->where('is_active', true)
            ->when($filters['q'] ?? null, function ($query, string $q) {
                $query->where(function ($inner) use ($q) {
                    $inner->where('name', 'like', "%{$q}%")
                        ->orWhereHas('skus', fn ($skuQuery) => $skuQuery->where('sku', 'like', "%{$q}%"))
                        ->orWhereHas('brand', fn ($brandQuery) => $brandQuery->where('name', 'like', "%{$q}%"))
                        ->orWhere('description', 'like', "%{$q}%");
                });
            })
            ->when($filters['brand'] ?? null, fn ($query, $brand) => $query->where('brand_id', $brand))
            ->when($filters['category'] ?? null, fn ($query, $category) => $query->where('category_id', $category))
            ->when($filters['min_price'] ?? null, fn ($query, $min) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereRaw('COALESCE(sale_price, price) >= ?', [$min])))
            ->when($filters['max_price'] ?? null, fn ($query, $max) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereRaw('COALESCE(sale_price, price) <= ?', [$max])))
            ->when(($filters['on_sale'] ?? false) === '1' || ($filters['on_sale'] ?? false) === true, fn ($query) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereNotNull('sale_price')->whereColumn('sale_price', '<', 'price')))
            ->when($filters['min_rating'] ?? null, fn ($query, $rating) => $query->whereRaw('(select avg(rating) from reviews where reviews.product_id = products.id) >= ?', [$rating]))
            ->when(true, function ($query) use ($sort) {
                return match ($sort) {
                    'price_asc' => $query->orderBy(Sku::query()->selectRaw('COALESCE(sale_price, price)')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    'price_desc' => $query->orderByDesc(Sku::query()->selectRaw('COALESCE(sale_price, price)')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1))->orderByDesc('id'),
                    'name_asc' => $query->orderBy('name')->orderByDesc('id'),
                    'popular' => $query->orderByDesc('sold')->orderByDesc('id'),
                    'rating' => $query->orderByDesc('reviews_avg_rating')->orderByDesc('id'),
                    'discount' => $query->orderByRaw('(COALESCE((select sale_price from skus where skus.product_id = products.id and skus.is_default = true limit 1), (select price from skus where skus.product_id = products.id and skus.is_default = true limit 1)) / NULLIF((select price from skus where skus.product_id = products.id and skus.is_default = true limit 1), 0)) asc')->orderByDesc('id'),
                    default => $query->latest()->orderByDesc('id'),
                };
            })
            ->paginate($perPage)
            ->withQueryString();

        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products as products_count' => fn ($query) => $query->where('is_active', true)])
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return response()->json([
            'filters' => $filters,
            'brands' => Brand::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'slug']),
            'categories' => $categories,
            'products' => ProductResource::collection($products)->response()->getData(true),
        ]);
    }

    public function categoryProducts(Request $request, Category $category): JsonResponse
    {
        abort_unless($category->is_active, 404);

        $filters = $request->only(['q', 'min_price', 'max_price', 'on_sale', 'sort', 'per_page']);
        $sort = $filters['sort'] ?? 'popular';
        $allowedSorts = ['latest', 'price_asc', 'price_desc', 'name_asc', 'popular', 'rating', 'discount'];
        $sort = in_array($sort, $allowedSorts, true) ? $sort : 'popular';
        $perPage = min(48, max(1, (int) ($filters['per_page'] ?? 12)));

        $products = Product::query()
            ->with(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'images'])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->where('is_active', true)
            ->where('category_id', $category->id)
            ->when($filters['q'] ?? null, fn ($query, string $q) => $query->where(fn ($inner) => $inner->where('name', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%")))
            ->when($filters['min_price'] ?? null, fn ($query, $min) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereRaw('COALESCE(sale_price, price) >= ?', [$min])))
            ->when($filters['max_price'] ?? null, fn ($query, $max) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereRaw('COALESCE(sale_price, price) <= ?', [$max])))
            ->when(($filters['on_sale'] ?? false) === '1' || ($filters['on_sale'] ?? false) === true, fn ($query) => $query->whereHas('defaultSku', fn ($skuQuery) => $skuQuery->whereNotNull('sale_price')->whereColumn('sale_price', '<', 'price')))
            ->when(true, function ($query) use ($sort) {
                return match ($sort) {
                    'price_asc' => $query->orderBy(Sku::query()->selectRaw('COALESCE(sale_price, price)')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1)),
                    'price_desc' => $query->orderByDesc(Sku::query()->selectRaw('COALESCE(sale_price, price)')->whereColumn('product_id', 'products.id')->where('is_default', true)->limit(1)),
                    'name_asc' => $query->orderBy('name'),
                    'rating' => $query->orderByDesc('reviews_avg_rating'),
                    'discount' => $query->orderByRaw('(COALESCE((select sale_price from skus where skus.product_id = products.id and skus.is_default = true limit 1), (select price from skus where skus.product_id = products.id and skus.is_default = true limit 1)) / NULLIF((select price from skus where skus.product_id = products.id and skus.is_default = true limit 1), 0)) asc'),
                    'latest' => $query->latest(),
                    default => $query->orderByDesc('sold')->latest(),
                };
            })
            ->paginate($perPage)
            ->withQueryString();

        return response()->json([
            'category' => ['id' => $category->id, 'name' => $category->name, 'slug' => $category->slug],
            'total' => $products->total(),
            'products' => ProductResource::collection($products)->response()->getData(true),
        ]);
    }

    public function showProductById(Product $product): JsonResponse
    {
        return $this->productDetails($product);
    }

    public function showProduct(Product $product): JsonResponse
    {
        return $this->productDetails($product);
    }

    private function productDetails(Product $product): JsonResponse
    {
        abort_unless($product->is_active, 404);
        $product->load(['brand:id,name,slug', 'category:id,name,slug', 'defaultSku', 'skus', 'images']);
        $product->loadCount('reviews');
        $product->loadAvg('reviews', 'rating');

        $related = Product::query()
            ->with(['brand:id,name,slug', 'defaultSku', 'images'])
            ->withCount('reviews')
            ->withAvg('reviews', 'rating')
            ->where('is_active', true)
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->id)
            ->latest()
            ->limit(4)
            ->get();

        return response()->json([
            'data' => ProductResource::make($product),
            'related' => ProductResource::collection($related),
        ]);
    }
}
