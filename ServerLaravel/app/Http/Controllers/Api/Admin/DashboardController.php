<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\Sku;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $recent = Order::query()
            ->with(['user:id,name,email', 'items.product:id,name,slug', 'items.product.images'])
            ->withCount('items')
            ->latest()
            ->limit(8)
            ->get();

        return response()->json([
            'data' => [
                'stats' => [
                    'brands' => Brand::query()->count(),
                    'categories' => Category::query()->count(),
                    'products' => Product::query()->count(),
                    'skus' => Sku::query()->count(),
                    'orders' => Order::query()->count(),
                    'users' => User::query()->count(),
                    'coupons' => Coupon::query()->count(),
                    'pending_orders' => Order::query()->where('status', Order::STATUS_PENDING)->count(),
                    'revenue' => (string) Order::query()->where('status', '!=', Order::STATUS_CANCELLED)->sum('total'),
                ],
                'recent_orders' => OrderResource::collection($recent),
            ],
        ]);
    }
}
