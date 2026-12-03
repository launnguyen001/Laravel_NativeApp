<?php

namespace Database\Factories;

use App\Models\Coupon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Coupon>
 */
class CouponFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement([Coupon::TYPE_PERCENT, Coupon::TYPE_FIXED, Coupon::TYPE_SHIPPING]);

        return [
            'code' => strtoupper(fake()->unique()->bothify('????####')),
            'type' => $type,
            'value' => match ($type) {
                Coupon::TYPE_PERCENT => fake()->numberBetween(5, 30),
                Coupon::TYPE_FIXED => fake()->numberBetween(5, 50),
                default => 0,
            },
            'min_spend' => fake()->randomElement([0, 50, 100, 250]),
            'label' => fake()->sentence(4),
            'active' => true,
            'used_count' => fake()->numberBetween(0, 100),
            'usage_limit' => fake()->optional()->numberBetween(100, 1000),
            'expires_at' => fake()->optional()->dateTimeBetween('now', '+1 year'),
        ];
    }
}
