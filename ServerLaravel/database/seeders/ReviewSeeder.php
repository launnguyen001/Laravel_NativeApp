<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ReviewSeeder extends Seeder
{
    public function run(): void
    {
        $reviews = require __DIR__.'/data/reviews.php';
        $products = Product::query()->get()->keyBy('slug');

        foreach ($reviews as $review) {
            $product = $products->get($review['product_slug']);

            if (! $product) {
                continue;
            }

            $user = User::query()->firstOrCreate(
                ['email' => Str::slug($review['user']).'@example.com'],
                [
                    'name' => $review['user'],
                    'password' => 'password',
                    'is_admin' => false,
                ],
            );

            Review::query()->updateOrCreate(
                ['user_id' => $user->id, 'product_id' => $product->id],
                ['rating' => $review['rating'], 'text' => $review['text']],
            );
        }
    }
}
