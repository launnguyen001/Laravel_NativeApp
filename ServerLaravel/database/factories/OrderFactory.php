<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 20, 500);
        $discount = fake()->randomElement([0, 0, fake()->randomFloat(2, 5, 30)]);
        $shipping = fake()->randomElement([0, 5, 12]);
        $tax = round(max(0, $subtotal - $discount) * 0.08, 2);
        $total = round($subtotal - $discount + $shipping + $tax, 2);
        $placedAt = fake()->dateTimeBetween('-60 days', 'now');

        return [
            'user_id' => User::factory(),
            'code' => 'ORD-'.fake()->unique()->numerify('########').'-'.strtoupper(fake()->lexify('???')),
            'idempotency_key' => null,
            'reservation_id' => null,
            'status' => fake()->randomElement([
                Order::STATUS_PENDING,
                Order::STATUS_CONFIRMED,
                Order::STATUS_SHIPPING,
                Order::STATUS_DELIVERED,
                Order::STATUS_CANCELLED,
            ]),
            'customer_name' => fake()->name(),
            'customer_email' => fake()->safeEmail(),
            'customer_phone' => fake()->numerify('+1 415 555 ####'),
            'shipping_address' => fake()->address(),
            'note' => fake()->optional()->sentence(),
            'subtotal' => $subtotal,
            'discount' => $discount,
            'shipping_fee' => $shipping,
            'tax' => $tax,
            'total' => $total,
            'shipping_method' => fake()->randomElement(['standard', 'express', 'pickup']),
            'payment_label' => fake()->randomElement(['Visa •••• 4242', 'Mastercard •••• 8821', 'Cash on delivery']),
            'address_snapshot' => [
                'label' => 'Home',
                'name' => fake()->name(),
                'phone' => fake()->numerify('+1 415 555 ####'),
                'line1' => fake()->streetAddress(),
                'line2' => fake()->optional()->secondaryAddress(),
                'city' => fake()->city(),
                'state' => fake()->stateAbbr(),
                'zip' => fake()->postcode(),
                'country' => 'United States',
            ],
            'placed_at' => $placedAt,
            'confirmed_at' => null,
            'shipping_at' => null,
            'delivered_at' => null,
            'cancelled_at' => null,
            'stock_restored_at' => null,
        ];
    }
}
