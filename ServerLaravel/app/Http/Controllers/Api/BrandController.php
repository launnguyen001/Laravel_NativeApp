<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBrandRequest;
use App\Http\Requests\UpdateBrandRequest;
use App\Http\Resources\BrandResource;
use App\Models\Brand;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BrandController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->only(['q', 'is_active', 'sort', 'per_page']);
        $sort = in_array($filters['sort'] ?? 'latest', ['latest', 'oldest', 'name_asc', 'name_desc'], true) ? ($filters['sort'] ?? 'latest') : 'latest';
        $perPage = min(50, max(1, (int) ($filters['per_page'] ?? 15)));

        $brands = Brand::query()
            ->withCount('products')
            ->when($filters['q'] ?? null, fn ($q, $v) => $q->where(fn ($i) => $i->where('name', 'like', "%{$v}%")->orWhere('slug', 'like', "%{$v}%")))
            ->when(isset($filters['is_active']) && $filters['is_active'] !== '', fn ($q) => $q->where('is_active', filter_var($filters['is_active'], FILTER_VALIDATE_BOOLEAN)))
            ->when(true, fn ($q) => match ($sort) {
                'oldest' => $q->oldest()->orderBy('id'),
                'name_asc' => $q->orderBy('name')->orderByDesc('id'),
                'name_desc' => $q->orderByDesc('name')->orderByDesc('id'),
                default => $q->latest()->orderByDesc('id'),
            })
            ->paginate($perPage)
            ->withQueryString();

        return BrandResource::collection($brands);
    }

    public function trash(Request $request): AnonymousResourceCollection
    {
        $perPage = min(50, max(1, (int) ($request->query('per_page', 15))));
        $brands = Brand::onlyTrashed()->withCount('products')->latest('deleted_at')->paginate($perPage)->withQueryString();

        return BrandResource::collection($brands);
    }

    public function store(StoreBrandRequest $request): JsonResponse
    {
        $brand = Brand::query()->create($request->validated());
        $brand->loadCount('products');

        return BrandResource::make($brand)->response()->setStatusCode(201);
    }

    public function show(Brand $brand): BrandResource
    {
        $brand->loadCount('products');

        return BrandResource::make($brand);
    }

    public function update(UpdateBrandRequest $request, Brand $brand): BrandResource
    {
        $brand->update($request->validated());
        $brand->loadCount('products');

        return BrandResource::make($brand);
    }

    public function destroy(Brand $brand): JsonResponse
    {
        $brand->delete();

        return response()->json(null, 204);
    }

    public function restore(Brand $brand): BrandResource
    {
        $brand->restore();
        $brand->loadCount('products');

        return BrandResource::make($brand);
    }

    public function forceDelete(Brand $brand): JsonResponse
    {
        try {
            $brand->forceDelete();
        } catch (QueryException $exception) {
            if ($this->isForeignKeyConstraintViolation($exception)) {
                return response()->json([
                    'message' => 'Không thể xóa vĩnh viễn thương hiệu vì vẫn còn sản phẩm đang tham chiếu. Hãy xóa hoặc chuyển sản phẩm sang thương hiệu khác trước.',
                ], 409);
            }

            throw $exception;
        }

        return response()->json(null, 204);
    }

    private function isForeignKeyConstraintViolation(QueryException $exception): bool
    {
        return in_array((string) $exception->getCode(), ['23000', '23503'], true);
    }
}
