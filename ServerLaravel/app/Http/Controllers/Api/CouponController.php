<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function index(): JsonResponse
    {
        $coupons = Coupon::query()
            ->where('active', true)
            ->where(function ($query) {
                $query->whereNull('expires_at')->orWhere('expires_at', '>=', now());
            })
            ->where(function ($query) {
                $query->whereNull('usage_limit')->orWhereColumn('used_count', '<', 'usage_limit');
            })
            ->orderBy('min_spend')
            ->orderBy('code')
            ->get();

        return response()->json(['data' => CouponResource::collection($coupons)]);
    }

    public function validateCode(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50'],
            'subtotal' => ['nullable', 'numeric', 'min:0'],
        ]);

        $code = strtoupper(trim($data['code']));
        $subtotal = (float) ($data['subtotal'] ?? 0);
        $coupon = Coupon::query()->where('code', $code)->first();

        if (! $coupon) {
            return response()->json([
                'message' => 'Mã giảm giá không hợp lệ.',
                'errors' => ['code' => ['Mã giảm giá không hợp lệ.']],
            ], 422);
        }

        if (! $coupon->active) {
            return response()->json([
                'message' => 'Mã giảm giá đang tạm dừng.',
                'errors' => ['code' => ['Mã giảm giá đang tạm dừng.']],
            ], 422);
        }

        if ($coupon->isExpired()) {
            return response()->json([
                'message' => 'Mã giảm giá đã hết hạn.',
                'errors' => ['code' => ['Mã giảm giá đã hết hạn.']],
            ], 422);
        }

        if ($coupon->isExhausted()) {
            return response()->json([
                'message' => 'Mã giảm giá đã được sử dụng hết.',
                'errors' => ['code' => ['Mã giảm giá đã được sử dụng hết.']],
            ], 422);
        }

        if ($request->filled('subtotal') && $subtotal < (float) $coupon->min_spend) {
            return response()->json([
                'message' => 'Giá trị đơn hàng chưa đạt mức tối thiểu.',
                'errors' => ['code' => ['Giá trị đơn hàng chưa đạt mức tối thiểu.']],
            ], 422);
        }

        return response()->json([
            'message' => 'Mã giảm giá hợp lệ.',
            'data' => CouponResource::make($coupon),
            'discount' => $coupon->type === Coupon::TYPE_SHIPPING ? 0 : $coupon->discountFor($subtotal),
            'free_shipping' => $coupon->type === Coupon::TYPE_SHIPPING,
        ]);
    }
}
