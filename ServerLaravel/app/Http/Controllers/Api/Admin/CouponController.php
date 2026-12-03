<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CouponResource;
use App\Models\Coupon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CouponController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['q', 'status']);
        $perPage = min(100, max(1, (int) $request->query('per_page', 50)));

        $coupons = Coupon::query()
            ->when($filters['q'] ?? null, function ($query, $search) {
                $query->where(function ($inner) use ($search) {
                    $inner->where('code', 'like', "%{$search}%")
                        ->orWhere('label', 'like', "%{$search}%");
                });
            })
            ->when($filters['status'] ?? null, function ($query, $status) {
                match ($status) {
                    'active' => $query->where('active', true),
                    'paused' => $query->where('active', false),
                    'expired' => $query->whereNotNull('expires_at')->where('expires_at', '<', now()),
                    default => $query,
                };
            })
            ->orderByDesc('active')
            ->orderBy('code')
            ->paginate($perPage)
            ->withQueryString();

        return CouponResource::collection($coupons)->response();
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        $coupon = Coupon::query()->create($data);

        return response()->json([
            'message' => 'Đã tạo mã giảm giá.',
            'data' => CouponResource::make($coupon),
        ], 201);
    }

    public function update(Request $request, Coupon $coupon): JsonResponse
    {
        $data = $this->validated($request, $coupon);
        $coupon->update($data);

        return response()->json([
            'message' => 'Đã cập nhật mã giảm giá.',
            'data' => CouponResource::make($coupon->fresh()),
        ]);
    }

    public function destroy(Coupon $coupon): JsonResponse
    {
        $coupon->delete();

        return response()->json(null, 204);
    }

    public function toggle(Coupon $coupon): JsonResponse
    {
        $coupon->update(['active' => ! $coupon->active]);

        return response()->json([
            'message' => $coupon->active ? 'Đã kích hoạt mã giảm giá.' : 'Đã tạm dừng mã giảm giá.',
            'data' => CouponResource::make($coupon->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Coupon $coupon = null): array
    {
        $data = $request->validate([
            'code' => [
                'required',
                'string',
                'max:50',
                'regex:/^[A-Za-z0-9_-]+$/',
                Rule::unique('coupons', 'code')->ignore($coupon),
            ],
            'type' => ['required', 'string', Rule::in([Coupon::TYPE_PERCENT, Coupon::TYPE_FIXED, Coupon::TYPE_SHIPPING])],
            'value' => ['nullable', 'numeric', 'min:0'],
            'min_spend' => ['nullable', 'numeric', 'min:0'],
            'label' => ['required', 'string', 'max:255'],
            'active' => ['sometimes', 'boolean'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'used_count' => ['sometimes', 'integer', 'min:0'],
            'expires_at' => ['nullable', 'date'],
        ], [
            'code.required' => 'Vui lòng nhập mã giảm giá.',
            'code.regex' => 'Mã chỉ được chứa chữ, số, dấu - hoặc _.',
            'code.unique' => 'Mã giảm giá này đã tồn tại.',
            'type.required' => 'Vui lòng chọn loại giảm giá.',
            'label.required' => 'Vui lòng nhập mô tả.',
        ]);

        $data['code'] = strtoupper(trim($data['code']));
        $data['type'] = $data['type'];
        $data['value'] = $data['type'] === Coupon::TYPE_SHIPPING ? 0 : ($data['value'] ?? 0);
        $data['min_spend'] = $data['min_spend'] ?? 0;

        if (array_key_exists('active', $data)) {
            $data['active'] = filter_var($data['active'], FILTER_VALIDATE_BOOLEAN);
        }

        return $data;
    }
}
