<?php

namespace Database\Factories;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Notification>
 */
class NotificationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'type' => fake()->randomElement(['order', 'promo', 'price', 'system']),
            'title' => fake()->sentence(4),
            'body' => fake()->paragraph(),
            'href' => fake()->optional()->url(),
            'read_at' => fake()->optional(0.4)->dateTimeBetween('-1 month', 'now'),
        ];
    }

    public function unread(): static
    {
        return $this->state(fn (array $attributes): array => ['read_at' => null]);
    }
}
