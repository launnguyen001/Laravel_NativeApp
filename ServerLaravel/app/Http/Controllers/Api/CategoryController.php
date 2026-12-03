<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->only(['q', 'is_active', 'sort', 'per_page']);
        $sort = in_array($filters['sort'] ?? 'latest', ['latest', 'oldest', 'name_asc', 'name_desc'], true) ? ($filters['sort'] ?? 'latest') : 'latest';
        $perPage = min(50, max(1, (int) ($filters['per_page'] ?? 15)));

        $categories = Category::query()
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

        return CategoryResource::collection($categories);
    }

    public function trash(Request $request): AnonymousResourceCollection
    {
        $perPage = min(50, max(1, (int) ($request->query('per_page', 15))));
        $categories = Category::onlyTrashed()->withCount('products')->latest('deleted_at')->paginate($perPage)->withQueryString();

        return CategoryResource::collection($categories);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = Category::query()->create($request->validated());
        $category->loadCount('products');

        return CategoryResource::make($category)->response()->setStatusCode(201);
    }

    public function show(Category $category): CategoryResource
    {
        $category->loadCount('products');

        return CategoryResource::make($category);
    }

    public function update(UpdateCategoryRequest $request, Category $category): CategoryResource
    {
        $category->update($request->validated());
        $category->loadCount('products');

        return CategoryResource::make($category);
    }

    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json(null, 204);
    }

    public function restore(Category $category): CategoryResource
    {
        $category->restore();
        $category->loadCount('products');

        return CategoryResource::make($category);
    }

    public function forceDelete(Category $category): JsonResponse
    {
        try {
            $category->forceDelete();
        } catch (QueryException $exception) {
            if ($this->isForeignKeyConstraintViolation($exception)) {
                return response()->json([
                    'message' => 'Không thể xóa vĩnh viễn danh mục vì vẫn còn sản phẩm đang tham chiếu. Hãy xóa hoặc chuyển sản phẩm sang danh mục khác trước.',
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
