<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\SupportMessageResource;
use App\Models\SupportMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $messages = $this->query($request)
            ->oldest()
            ->limit(200)
            ->get();

        return response()->json(['data' => SupportMessageResource::collection($messages)]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'text' => ['required', 'string', 'min:1', 'max:2000'],
        ], [
            'text.required' => 'Vui lòng nhập nội dung tin nhắn.',
        ]);

        $user = $request->user();

        $message = SupportMessage::query()->create([
            'user_id' => $user?->id,
            'session_id' => $user ? null : $request->session()->getId(),
            'from' => SupportMessage::FROM_USER,
            'text' => $data['text'],
        ]);

        SupportMessage::query()->create([
            'user_id' => $user?->id,
            'session_id' => $user ? null : $request->session()->getId(),
            'from' => SupportMessage::FROM_AGENT,
            'text' => 'Cảm ơn bạn đã liên hệ! Đội ngũ hỗ trợ sẽ phản hồi trong vài phút. Trong lúc chờ, bạn có thể theo dõi đơn hàng ở mục Đơn hàng.',
        ]);

        $messages = $this->query($request)->oldest()->limit(200)->get();

        return response()->json([
            'message' => 'Đã gửi tin nhắn.',
            'data' => SupportMessageResource::collection($messages),
            'last' => SupportMessageResource::make($message),
        ], 201);
    }

    private function query(Request $request)
    {
        $user = $request->user();

        return SupportMessage::query()->when(
            $user,
            fn ($query) => $query->where('user_id', $user->id),
            fn ($query) => $query->where('session_id', $request->session()->getId()),
        );
    }
}
