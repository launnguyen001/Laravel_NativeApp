<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['status', 'q', 'sort', 'per_page']);
        $sort = in_array($filters['sort'] ?? 'latest', ['latest', 'oldest', 'total_desc', 'total_asc'], true)
            ? ($filters['sort'] ?? 'latest')
            : 'latest';
        $perPage = min(50, max(1, (int) ($filters['per_page'] ?? 10)));

        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['items.product:id,name,slug', 'items.product.images'])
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

    public function show(Request $request, Order $order): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);
        $order->load(['items.product:id,name,slug', 'items.product.images']);

        return response()->json(['data' => OrderResource::make($order)]);
    }

    public function cancel(Request $request, Order $order, OrderService $orders): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        try {
            $order = $orders->transition($order, Order::STATUS_CANCELLED, $request->user());
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Không thể hủy đơn hàng.', 'errors' => $e->errors()], 422);
        }

        return response()->json(['message' => 'Đã hủy đơn hàng.', 'data' => OrderResource::make($order)]);
    }
}
