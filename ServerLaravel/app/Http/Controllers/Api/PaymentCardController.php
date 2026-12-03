<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PaymentCardResource;
use App\Models\PaymentCard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentCardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $cards = $request->user()->paymentCards()
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => PaymentCardResource::collection($cards)]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'brand' => ['required', 'string', 'max:30'],
            'last4' => ['required', 'string', 'regex:/^\d{4}$/'],
            'holder' => ['required', 'string', 'max:255'],
            'expiry' => ['required', 'string', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/'],
            'color' => ['nullable', 'string', 'max:20'],
            'is_default' => ['sometimes', 'boolean'],
        ], [
            'brand.required' => 'Vui lòng chọn loại thẻ.',
            'last4.required' => 'Số thẻ không hợp lệ.',
            'last4.regex' => 'Số thẻ không hợp lệ.',
            'holder.required' => 'Vui lòng nhập tên chủ thẻ.',
            'expiry.regex' => 'Ngày hết hạn phải có định dạng MM/YY.',
        ]);

        $isFirst = ! $user->paymentCards()->exists();
        $data['is_default'] = $request->boolean('is_default') || $isFirst;

        $card = DB::transaction(function () use ($user, $data): PaymentCard {
            if ($data['is_default']) {
                $user->paymentCards()->update(['is_default' => false]);
            }

            return $user->paymentCards()->create($data);
        });

        return response()->json([
            'message' => 'Đã thêm phương thức thanh toán.',
            'data' => PaymentCardResource::make($card),
        ], 201);
    }

    public function destroy(Request $request, PaymentCard $paymentCard): JsonResponse
    {
        abort_unless($paymentCard->user_id === $request->user()->id, 403);
        $wasDefault = $paymentCard->is_default;
        $paymentCard->delete();

        if ($wasDefault) {
            $request->user()->paymentCards()->orderBy('id')->first()?->update(['is_default' => true]);
        }

        return response()->json(null, 204);
    }

    public function setDefault(Request $request, PaymentCard $paymentCard): JsonResponse
    {
        abort_unless($paymentCard->user_id === $request->user()->id, 403);

        DB::transaction(function () use ($request, $paymentCard): void {
            $request->user()->paymentCards()->update(['is_default' => false]);
            $request->user()->paymentCards()->whereKey($paymentCard->id)->update(['is_default' => true]);
        });

        return response()->json([
            'message' => 'Đã đặt thẻ mặc định.',
            'data' => PaymentCardResource::make($paymentCard->fresh()),
        ]);
    }
}
