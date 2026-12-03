<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = require __DIR__.'/data/catalog.php';

        foreach ($catalog['brands'] as $brand) {
            Brand::query()->updateOrCreate(
                ['slug' => $brand['slug']],
                [...$brand, 'is_active' => true],
            );
        }
    }
}
