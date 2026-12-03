<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'avatar_color' => $this->avatar_color,
            'is_admin' => (bool) $this->is_admin,
            'role' => $this->is_admin ? 'admin' : 'user',
            'joined_at' => $this->created_at?->toISOString(),
            'orders_count' => $this->whenCounted('orders'),
            'orders_sum_total' => $this->when(isset($this->orders_sum_total), fn () => (string) $this->orders_sum_total),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
