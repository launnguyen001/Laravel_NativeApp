<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ReviewController extends Controller
{
    public function index(Product $product): AnonymousResourceCollection
    {
        $reviews = $product->reviews()
            ->with('user:id,name')
            ->latest()
            ->limit(100)
            ->get();

        return ReviewResource::collection($reviews);
    }

    public function store(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'text' => ['required', 'string', 'min:3', 'max:2000'],
        ], [
            'rating.required' => 'Vui lòng chọn số sao.',
            'rating.min' => 'Số sao phải từ 1 đến 5.',
            'rating.max' => 'Số sao phải từ 1 đến 5.',
            'text.required' => 'Vui lòng nhập nội dung đánh giá.',
            'text.min' => 'Nội dung đánh giá quá ngắn.',
        ]);

        $review = Review::query()->updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
            ],
            [
                'rating' => $data['rating'],
                'text' => $data['text'],
            ],
        );

        $review->load('user:id,name');

        return response()->json([
            'message' => 'Đã gửi đánh giá.',
            'data' => ReviewResource::make($review),
        ], $review->wasRecentlyCreated ? 201 : 200);
    }

    public function destroy(Request $request, Review $review): JsonResponse
    {
        abort_unless($review->user_id === $request->user()->id || $request->user()->is_admin, 403);
        $review->delete();

        return response()->json(['message' => 'Đã xóa đánh giá.']);
    }
}
