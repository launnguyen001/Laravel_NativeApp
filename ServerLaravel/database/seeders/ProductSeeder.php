<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = require __DIR__.'/data/catalog.php';

        $brands = Brand::query()->get()->keyBy('slug');
        $categories = Category::query()->get()->keyBy('slug');

        foreach ($catalog['products'] as $product) {
            if (! in_array($product['category'], ['Electronics', 'Audio', 'Wearables'], true)) {
                $trashed = Product::query()->withTrashed()->where('slug', $product['slug'])->first();
                if ($trashed) {
                    $trashed->skus()->updateOrCreate(
                        ['is_default' => true],
                        [...$product['sku'], 'is_default' => true],
                    );
                }

                continue;
            }

            $brand = $brands->get(Str::slug($product['brand']));
            $category = $categories->get(Str::slug($product['category']));

            if (! $brand || ! $category) {
                continue;
            }

            $sku = $product['sku'];
            unset($product['brand'], $product['category'], $product['sku']);

            $saved = Product::query()->updateOrCreate(
                ['slug' => $product['slug']],
                [
                    ...$product,
                    'brand_id' => $brand->id,
                    'category_id' => $category->id,
                    'is_active' => true,
                ],
            );

            $saved->skus()->updateOrCreate(
                ['is_default' => true],
                [...$sku, 'is_default' => true],
            );
        }
    }
}
