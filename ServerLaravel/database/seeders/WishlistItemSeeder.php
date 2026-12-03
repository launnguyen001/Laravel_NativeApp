<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use App\Models\WishlistItem;
use Illuminate\Database\Seeder;

class WishlistItemSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $slugs = ['pulsebuds-pro-anc', 'pixel-9-pro-demo', 'chrono-fit-watch-s3', 'canon-eos-r8-demo'];
        $products = Product::query()->whereIn('slug', $slugs)->get();

        foreach ($products as $product) {
            WishlistItem::query()->firstOrCreate([
                'user_id' => $user->id,
                'product_id' => $product->id,
            ]);
        }
    }
}
