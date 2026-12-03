<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['status', 'q', 'sort', 'per_page', 'user_id']);
        $sort = in_array($filters['sort'] ?? 'latest', ['latest', 'oldest', 'total_desc', 'total_asc'], true)
            ? ($filters['sort'] ?? 'latest')
            : 'latest';
        $perPage = min(50, max(1, (int) ($filters['per_page'] ?? 15)));

        $orders = Order::query()
            ->with(['user:id,name,email', 'items.product:id,name,slug', 'items.product.images'])
            ->withCount('items')
            ->filter($filters)
            ->when(true, function ($query) use ($sort) {
                return match ($sort) {
                    'oldest' => $query->oldest()->orderBy('id'),
                    'total_desc' => $query->orderByDesc('total')->orderByDesc('id'),
                    'total_asc' => $query->orderBy('total')->orderByDesc('id'),
                    default => $query->latest()->orderByDesc('id'),
                };
            })
            ->paginate($perPage)
            ->withQueryString();

        return OrderResource::collection($orders)->response();
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['items.product:id,name,slug', 'items.product.images', 'user:id,name,email']);

        return response()->json(['data' => OrderResource::make($order)]);
    }

    public function updateStatus(Request $request, Order $order, OrderService $orders): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in([
                Order::STATUS_PENDING,
                Order::STATUS_CONFIRMED,
                Order::STATUS_SHIPPING,
                Order::STATUS_DELIVERED,
                Order::STATUS_CANCELLED,
            ])],
        ]);

        try {
            $order = $orders->transition($order, $data['status'], $request->user());
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Không thể cập nhật trạng thái.', 'errors' => $e->errors()], 422);
        }

        return response()->json(['message' => 'Đã cập nhật trạng thái đơn hàng.', 'data' => OrderResource::make($order)]);
    }
}
