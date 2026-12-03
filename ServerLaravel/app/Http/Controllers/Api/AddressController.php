<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AddressResource;
use App\Models\Address;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $addresses = $request->user()->addresses()
            ->orderByDesc('is_default')
            ->orderBy('id')
            ->get();

        return response()->json(['data' => AddressResource::collection($addresses)]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $this->validated($request);
        $isFirst = ! $user->addresses()->exists();
        $data['is_default'] = $request->boolean('is_default') || $isFirst;

        $address = DB::transaction(function () use ($user, $data): Address {
            if ($data['is_default']) {
                $user->addresses()->update(['is_default' => false]);
            }

            return $user->addresses()->create($data);
        });

        return response()->json([
            'message' => 'Đã thêm địa chỉ.',
            'data' => AddressResource::make($address),
        ], 201);
    }

    public function update(Request $request, Address $address): JsonResponse
    {
        $this->ensureOwner($request, $address);
        $data = $this->validated($request);
        $data['is_default'] = $request->boolean('is_default');

        DB::transaction(function () use ($request, $address, $data): void {
            if ($data['is_default']) {
                $request->user()->addresses()->whereKeyNot($address->id)->update(['is_default' => false]);
            }

            $address->update($data);
        });

        $this->ensureDefaultExists($request->user());

        return response()->json([
            'message' => 'Đã cập nhật địa chỉ.',
            'data' => AddressResource::make($address->fresh()),
        ]);
    }

    public function destroy(Request $request, Address $address): JsonResponse
    {
        $this->ensureOwner($request, $address);
        $wasDefault = $address->is_default;
        $address->delete();

        if ($wasDefault) {
            $request->user()->addresses()->orderBy('id')->first()?->update(['is_default' => true]);
        }

        return response()->json(null, 204);
    }

    public function setDefault(Request $request, Address $address): JsonResponse
    {
        $this->ensureOwner($request, $address);

        DB::transaction(function () use ($request, $address): void {
            $request->user()->addresses()->update(['is_default' => false]);
            $request->user()->addresses()->whereKey($address->id)->update(['is_default' => true]);
        });

        return response()->json([
            'message' => 'Đã đặt địa chỉ mặc định.',
            'data' => AddressResource::make($address->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'label' => ['nullable', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'line1' => ['required', 'string', 'max:255'],
            'line2' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:255'],
            'state' => ['nullable', 'string', 'max:100'],
            'zip' => ['required', 'string', 'max:20'],
            'is_default' => ['sometimes', 'boolean'],
        ], [
            'name.required' => 'Vui lòng nhập tên người nhận.',
            'line1.required' => 'Vui lòng nhập địa chỉ.',
            'city.required' => 'Vui lòng nhập thành phố.',
            'zip.required' => 'Vui lòng nhập mã bưu chính.',
        ]);
    }

    private function ensureOwner(Request $request, Address $address): void
    {
        abort_unless($address->user_id === $request->user()->id, 403);
    }

    private function ensureDefaultExists($user): void
    {
        if (! $user->addresses()->where('is_default', true)->exists()) {
            $user->addresses()->orderBy('id')->first()?->update(['is_default' => true]);
        }
    }
}
