<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['q', 'role']);
        $perPage = min(100, max(1, (int) $request->query('per_page', 50)));

        $users = User::query()
            ->withCount('orders')
            ->withSum('orders', 'total')
            ->when($filters['q'] ?? null, function ($query, $search) {
                $query->where(function ($inner) use ($search) {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($filters['role'] ?? null, function ($query, $role) {
                $query->where('is_admin', $role === 'admin');
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        return UserResource::collection($users)->response();
    }

    public function updateRole(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', 'string', Rule::in(['admin', 'user', 'customer'])],
        ]);

        if ($user->id === $request->user()->id && $data['role'] !== 'admin') {
            return response()->json([
                'message' => 'Bạn không thể tự thu hồi quyền quản trị của mình.',
                'errors' => ['role' => ['Bạn không thể tự thu hồi quyền quản trị của mình.']],
            ], 422);
        }

        $user->update(['is_admin' => $data['role'] === 'admin']);

        return response()->json([
            'message' => 'Đã cập nhật vai trò.',
            'data' => UserResource::make($user->fresh()),
        ]);
    }
}
