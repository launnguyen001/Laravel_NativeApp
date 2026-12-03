<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Sku;
use Illuminate\Database\Seeder;

class SkuSeeder extends Seeder
{
    // Sample variant prices are integer amounts in VND.
    /**
     * Thêm thông số (màu sắc, cấu hình...) cho các sản phẩm hiện có trên bảng skus.
     *
     * @var array<int, array<string, mixed>>
     */
    private array $variantData = [
        'iphone-16-pro' => [
            'baseSku' => 'IP16P',
            'specifications' => [
                'chip' => 'Apple A18 Pro',
                'man_hinh' => '6.3 inch Super Retina XDR 120Hz',
                'camera' => '48MP chính + 48MP siêu rộng + 12MP tele 5x',
                'pin' => '3582 mAh, sạc nhanh 25W',
            ],
            'variants' => [
                ['color' => 'Titan Tự Nhiên', 'storage' => '128GB', 'price' => 28_990_000, 'salePrice' => 27_990_000, 'stock' => 10],
                ['color' => 'Titan Tự Nhiên', 'storage' => '256GB', 'price' => 31_990_000, 'salePrice' => null, 'stock' => 8],
                ['color' => 'Titan Xanh', 'storage' => '128GB', 'price' => 28_990_000, 'salePrice' => 27_990_000, 'stock' => 7],
                ['color' => 'Titan Đen', 'storage' => '256GB', 'price' => 31_990_000, 'salePrice' => 30_490_000, 'stock' => 5],
                ['color' => 'Titan Trắng', 'storage' => '512GB', 'price' => 36_990_000, 'salePrice' => null, 'stock' => 3],
            ],
        ],
        'samsung-galaxy-s24' => [
            'baseSku' => 'SGS24',
            'specifications' => [
                'chip' => 'Snapdragon 8 Gen 3',
                'man_hinh' => '6.2 inch Dynamic AMOLED 2X 120Hz',
                'camera' => '50MP chính + 12MP siêu rộng + 10MP tele 3x',
                'pin' => '4000 mAh, sạc nhanh 25W',
            ],
            'variants' => [
                ['color' => 'Đen Óc Chó', 'storage' => '256GB', 'price' => 22_990_000, 'salePrice' => null, 'stock' => 12],
                ['color' => 'Xám Onyx', 'storage' => '256GB', 'price' => 22_990_000, 'salePrice' => 21_990_000, 'stock' => 9],
                ['color' => 'Tím Bằng Lam', 'storage' => '512GB', 'price' => 25_990_000, 'salePrice' => null, 'stock' => 6],
                ['color' => 'Vàng Amber', 'storage' => '512GB', 'price' => 25_990_000, 'salePrice' => 24_490_000, 'stock' => 3],
            ],
        ],
        'sony-wh-1000xm5' => [
            'baseSku' => 'SONY-XM5',
            'specifications' => [
                'driver' => '30mm',
                'chong_on' => 'ANC chủ động 8 micro',
                'ket_noi' => 'Bluetooth 5.2, LDAC, multipoint',
                'pin' => '30 giờ nghe nhạc',
            ],
            'variants' => [
                ['color' => 'Đen', 'storage' => null, 'price' => 8_490_000, 'salePrice' => 7_990_000, 'stock' => 20],
                ['color' => 'Bạc', 'storage' => null, 'price' => 8_490_000, 'salePrice' => 7_990_000, 'stock' => 15],
                ['color' => 'Xanh S Mob', 'storage' => null, 'price' => 8_490_000, 'salePrice' => null, 'stock' => 5],
            ],
        ],
        'apple-20w-usb-c-adapter' => [
            'baseSku' => 'APL-20W',
            'specifications' => [
                'cong_suat' => '20W USB-C Power Delivery',
                'ket_noi' => '1 cổng USB-C',
                'tuong_thich' => 'iPhone, iPad, Apple Watch',
            ],
            'variants' => [
                ['color' => 'Trắng', 'storage' => null, 'price' => 590000, 'salePrice' => null, 'stock' => 100],
            ],
        ],
    ];

    public function run(): void
    {
        foreach ($this->variantData as $slug => $config) {
            $product = Product::query()->where('slug', $slug)->first();

            if (! $product) {
                continue;
            }

            foreach ($config['variants'] as $index => $variant) {
                $skuCode = $config['baseSku'].'-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);

                $specifications = array_merge(
                    $config['specifications'],
                    ['mau_sac' => $variant['color']],
                    array_filter(['bo_nho' => $variant['storage']], fn ($value) => $value !== null),
                );

                Sku::query()->updateOrCreate(
                    [
                        'product_id' => $product->id,
                        'sku' => $skuCode,
                    ],
                    [
                        'specifications' => $specifications,
                        'price' => $variant['price'],
                        'sale_price' => $variant['salePrice'],
                        'stock' => $variant['stock'],
                        'is_default' => $index === 0,
                    ],
                );
            }
        }
    }
}
