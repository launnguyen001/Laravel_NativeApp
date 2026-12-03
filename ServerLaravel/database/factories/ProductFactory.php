<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'brand_id' => Brand::factory(),
            'category_id' => Category::factory(),
            'name' => ucfirst($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'description' => fake()->optional()->paragraph(),
            'is_active' => true,
        ];
    }

    public function configure(): static
    {
        return $this->afterCreating(function (Product $product): void {
            $price = fake()->randomFloat(2, 100000, 50000000);
            $product->skus()->create([
                'sku' => strtoupper(fake()->unique()->bothify('SKU-####-???')),
                'price' => $price,
                'sale_price' => fake()->optional(0.3)->randomFloat(2, 50000, $price - 1),
                'stock' => fake()->numberBetween(0, 200),
                'is_default' => true,
            ]);
        });
    }
}
