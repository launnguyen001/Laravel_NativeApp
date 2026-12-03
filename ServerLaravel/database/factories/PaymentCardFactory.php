<?php

namespace Database\Factories;

use App\Models\PaymentCard;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PaymentCard>
 */
class PaymentCardFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'brand' => fake()->randomElement(['Visa', 'Mastercard', 'Amex']),
            'last4' => fake()->numerify('####'),
            'holder' => strtoupper(fake()->name()),
            'expiry' => fake()->numerify('##').'/'.fake()->numerify('##'),
            'color' => fake()->randomElement(['#1D4ED8', '#0F172A', '#0EA5E9']),
            'is_default' => false,
        ];
    }

    public function default(): static
    {
        return $this->state(fn (array $attributes): array => ['is_default' => true]);
    }
}
