<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class SkuSpecificationsSeeder extends Seeder
{
    public function run(): void
    {
        $iphoneSpecifications = [
            'Display' => '6.3-inch OLED, 120Hz',
            'Processor' => 'Apple A18 Pro',
            'Rear camera' => '48MP triple-camera system',
            'Connectivity' => '5G, Wi-Fi 7, Bluetooth 5.3',
            'Operating system' => 'iOS',
        ];

        Product::query()
            ->with('skus')
            ->whereIn('slug', ['iphone-16-pro-demo', 'galaxy-s25-ultra-demo', 'macbook-pro-14-demo', 'sony-alpha-a7-iv-demo', 'rog-ally-x-demo'])
            ->get()
            ->each(function (Product $product) use ($iphoneSpecifications): void {
                $defaultSku = $product->skus->firstWhere('is_default', true);
                if (! $defaultSku) {
                    return;
                }

                $baseSpecifications = $product->slug === 'iphone-16-pro-demo'
                    ? [...$iphoneSpecifications, ...($defaultSku->specifications ?? [])]
                    : ($defaultSku->specifications ?? []);

                foreach ($product->skus as $sku) {
                    $sku->update([
                        'specifications' => [...$baseSpecifications, ...($sku->specifications ?? [])],
                    ]);
                }
            });
    }
}
