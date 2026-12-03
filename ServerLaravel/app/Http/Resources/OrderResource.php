<?php

namespace App\Http\Resources;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Order
 */
class OrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $actor = $request->user();
        $allowedTransitions = $this->resource->allowedTransitionsFor($actor);

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'code' => $this->code,
            'status' => $this->status,
            'customer_name' => $this->customer_name,
            'customer_email' => $this->customer_email,
            'customer_phone' => $this->customer_phone,
            'shipping_address' => $this->shipping_address,
            'note' => $this->note,
            'subtotal' => $this->subtotal,
            'discount' => $this->discount ?? '0.00',
            'shipping_fee' => $this->shipping_fee,
            'shipping' => $this->shipping_fee,
            'tax' => $this->tax ?? '0.00',
            'total' => $this->total,
            'shipping_method' => $this->shipping_method,
            'payment_label' => $this->payment_label,
            'address_snapshot' => $this->address_snapshot,
            'placed_at' => $this->placed_at,
            'confirmed_at' => $this->confirmed_at,
            'shipping_at' => $this->shipping_at,
            'delivered_at' => $this->delivered_at,
            'cancelled_at' => $this->cancelled_at,
            'stock_restored_at' => $this->stock_restored_at,
            'timeline' => $this->timeline(),
            'items_count' => $this->whenCounted('items'),
            'can_cancel' => in_array(Order::STATUS_CANCELLED, $allowedTransitions, true),
            'allowed_transitions' => $allowedTransitions,
            'user' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
                'avatar_color' => $this->user->avatar_color,
            ]),
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }

    /**
     * @return list<array{status:string, at:string|null}>
     */
    private function timeline(): array
    {
        $events = [
            ['status' => Order::STATUS_PENDING, 'at' => $this->placed_at],
            ['status' => Order::STATUS_CONFIRMED, 'at' => $this->confirmed_at],
            ['status' => Order::STATUS_SHIPPING, 'at' => $this->shipping_at],
            ['status' => Order::STATUS_DELIVERED, 'at' => $this->delivered_at],
            ['status' => Order::STATUS_CANCELLED, 'at' => $this->cancelled_at],
        ];

        return collect($events)
            ->filter(fn (array $event): bool => $event['at'] !== null)
            ->map(fn (array $event): array => [
                'status' => $event['status'],
                'at' => $event['at']?->toISOString(),
            ])
            ->values()
            ->all();
    }
}
