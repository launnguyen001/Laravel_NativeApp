<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\SkuOption;
use Illuminate\Database\Seeder;

class SkuOptionSeeder extends Seeder
{
    public function run(): void
    {
        $sku = Product::query()->where('slug', 'iphone-16-pro-demo')->first()?->defaultSku;
        if (! $sku) {
            return;
        }

        foreach ([
            ['value' => '12 tháng', 'extend_price' => 0],
            ['value' => '24 tháng', 'extend_price' => 1_500_000],
        ] as $sortOrder => $option) {
            SkuOption::query()->updateOrCreate(
                ['sku_id' => (int) $sku->id, 'group_key' => 'bao-hanh-mo-rong', 'value' => $option['value']],
                [
                    ...$option,
                    'group_label' => 'Bảo hành mở rộng',
                    'group_key' => 'bao-hanh-mo-rong',
                    'is_required' => true,
                    'is_active' => true,
                    'sort_order' => $sortOrder,
                ],
            );
        }
    }
}
