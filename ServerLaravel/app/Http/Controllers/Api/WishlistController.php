<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\WishlistItemResource;
use App\Models\Product;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class WishlistController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $items = $request->user()->wishlistItems()
            ->with(['product.brand:id,name,slug', 'product.category:id,name,slug', 'product.defaultSku', 'product.images'])
            ->latest()
            ->get();

        $items->each(function (WishlistItem $item): void {
            $item->product?->loadCount('reviews');
            $item->product?->loadAvg('reviews', 'rating');
        });

        return WishlistItemResource::collection($items);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
        ]);

        $item = WishlistItem::query()->firstOrCreate([
            'user_id' => $request->user()->id,
            'product_id' => $data['product_id'],
        ]);

        $item->load(['product.brand:id,name,slug', 'product.category:id,name,slug', 'product.defaultSku', 'product.images']);
        $item->product?->loadCount('reviews');
        $item->product?->loadAvg('reviews', 'rating');

        return response()->json([
            'message' => 'Đã thêm vào danh sách yêu thích.',
            'data' => WishlistItemResource::make($item),
        ], $item->wasRecentlyCreated ? 201 : 200);
    }

    public function destroy(Request $request, Product $product): JsonResponse
    {
        $request->user()->wishlistItems()->where('product_id', $product->id)->delete();

        return response()->json(['message' => 'Đã xóa khỏi danh sách yêu thích.']);
    }
}
