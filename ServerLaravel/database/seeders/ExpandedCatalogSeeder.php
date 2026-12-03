<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ExpandedCatalogSeeder extends Seeder
{
    // Product and SKU prices are integer amounts in VND.
    public function run(): void
    {
        $categories = [
            ['name' => 'Smartphones', 'slug' => 'smartphones', 'description' => 'Smartphones and mobile devices.'],
            ['name' => 'Computers', 'slug' => 'computers', 'description' => 'Laptops and computer hardware.'],
            ['name' => 'Cameras', 'slug' => 'cameras', 'description' => 'Digital cameras and photography gear.'],
            ['name' => 'Gaming', 'slug' => 'gaming', 'description' => 'Consoles and gaming hardware.'],
        ];

        $brands = [
            ['name' => 'Apple', 'slug' => 'apple'],
            ['name' => 'Samsung', 'slug' => 'samsung'],
            ['name' => 'Google', 'slug' => 'google'],
            ['name' => 'Xiaomi', 'slug' => 'xiaomi'],
            ['name' => 'Lenovo', 'slug' => 'lenovo'],
            ['name' => 'ASUS', 'slug' => 'asus'],
            ['name' => 'Sony', 'slug' => 'sony'],
            ['name' => 'Canon', 'slug' => 'canon'],
            ['name' => 'Fujifilm', 'slug' => 'fujifilm'],
            ['name' => 'Razer', 'slug' => 'razer'],
            ['name' => 'Microsoft', 'slug' => 'microsoft'],
        ];

        foreach ($categories as $category) {
            Category::query()->updateOrCreate(['slug' => $category['slug']], [...$category, 'is_active' => true]);
        }

        foreach ($brands as $brand) {
            Brand::query()->updateOrCreate(
                ['slug' => $brand['slug']],
                [...$brand, 'description' => $brand['name'].' electronics.', 'is_active' => true],
            );
        }

        $products = [
            $this->product('Apple', 'Smartphones', 'iPhone 16 Pro', 'iphone-16-pro-demo', 'A pro camera system, bright OLED display and fast Apple silicon in a titanium design.', 28_990_000, 27_490_000, 24, ['6.3-inch OLED display', 'A18 Pro chip', '48MP triple camera']),
            $this->product('Samsung', 'Smartphones', 'Galaxy S25 Ultra', 'galaxy-s25-ultra-demo', 'Large AMOLED screen, built-in S Pen and a versatile multi-camera system.', 33_990_000, null, 18, ['6.9-inch AMOLED display', 'S Pen included', '200MP main camera']),
            $this->product('Google', 'Smartphones', 'Pixel 9 Pro', 'pixel-9-pro-demo', 'A compact flagship phone with a high-resolution display and computational photography.', 25_990_000, 23_490_000, 31, ['6.3-inch LTPO display', 'Tensor G4 chip', 'Triple rear camera']),
            $this->product('Xiaomi', 'Smartphones', 'Xiaomi 15', 'xiaomi-15-demo', 'A compact Android flagship with a vivid display, fast charging and Leica-tuned cameras.', 21_990_000, null, 27, ['6.36-inch AMOLED display', 'Snapdragon 8 Elite', '50MP triple camera']),
            $this->product('Apple', 'Computers', 'MacBook Pro 14', 'macbook-pro-14-demo', 'A portable professional laptop with a sharp display and all-day battery life.', 49_990_000, 46_990_000, 13, ['14.2-inch Liquid Retina XDR', 'M4 Pro chip', '24GB unified memory']),
            $this->product('Lenovo', 'Computers', 'ThinkPad X1 Carbon', 'thinkpad-x1-carbon-demo', 'A lightweight business laptop with a durable carbon-fiber chassis and comfortable keyboard.', 42_990_000, null, 16, ['14-inch OLED display', 'Intel Core Ultra 7', '1TB SSD']),
            $this->product('ASUS', 'Computers', 'Zenbook 14 OLED', 'zenbook-14-oled-demo', 'A slim everyday laptop with a high-contrast OLED screen and quiet performance.', 28_990_000, 25_990_000, 22, ['14-inch 3K OLED', 'Intel Core Ultra 7', '16GB memory']),
            $this->product('Apple', 'Computers', 'iPad Air 11', 'ipad-air-11-demo', 'A thin tablet for creative work, reading and video with support for a precision stylus.', 16_990_000, null, 33, ['11-inch Liquid Retina', 'M2 chip', 'Apple Pencil support']),
            $this->product('Sony', 'Cameras', 'Sony Alpha A7 IV', 'sony-alpha-a7-iv-demo', 'A full-frame mirrorless camera designed for detailed stills and high-quality video.', 62_990_000, 57_990_000, 8, ['33MP full-frame sensor', '4K 60p video', '5-axis stabilization']),
            $this->product('Canon', 'Cameras', 'Canon EOS R8', 'canon-eos-r8-demo', 'A compact full-frame camera with fast autofocus for portraits, travel and video.', 37_990_000, null, 11, ['24.2MP full-frame sensor', 'Dual Pixel CMOS AF II', '4K 60p video']),
            $this->product('Fujifilm', 'Cameras', 'Fujifilm X-T50', 'fujifilm-xt50-demo', 'A compact mirrorless camera with film simulations and in-body image stabilization.', 35_990_000, 33_490_000, 9, ['40.2MP APS-C sensor', 'In-body stabilization', '6.2K video']),
            $this->product('Sony', 'Cameras', 'Sony ZV-E10 II', 'sony-zv-e10-ii-demo', 'A lightweight creator camera with interchangeable lenses and a directional microphone.', 25_990_000, null, 20, ['26MP APS-C sensor', '4K 60p video', 'Interchangeable lens mount']),
            $this->product('Sony', 'Gaming', 'PlayStation 5 Slim', 'playstation-5-slim-demo', 'A compact current-generation console with fast storage and immersive 4K gaming.', 13_490_000, 12_490_000, 25, ['1TB SSD', '4K gaming output', 'DualSense controller']),
            $this->product('Microsoft', 'Gaming', 'Xbox Series X', 'xbox-series-x-demo', 'A powerful home console with quick resume and high frame-rate gaming.', 13_990_000, null, 17, ['1TB SSD', 'Up to 120 FPS', '4K UHD Blu-ray']),
            $this->product('ASUS', 'Gaming', 'ROG Ally X', 'rog-ally-x-demo', 'A handheld Windows gaming PC with a bright display and upgraded battery capacity.', 22_990_000, 20_990_000, 12, ['7-inch 120Hz display', '24GB memory', '80Wh battery']),
            $this->product('Razer', 'Gaming', 'Razer DeathAdder V3 Pro', 'razer-deathadder-v3-pro-demo', 'A lightweight wireless gaming mouse with a precise sensor and long battery life.', 3_790_000, null, 43, ['63g ergonomic body', '30K optical sensor', 'Up to 90-hour battery']),
        ];
        $defaultOptions = [
            'iphone-16-pro-demo' => ['color' => 'Natural Titanium', 'storage' => '256 GB'],
            'galaxy-s25-ultra-demo' => ['color' => 'Titanium Gray', 'storage' => '256 GB'],
            'macbook-pro-14-demo' => ['color' => 'Space Black', 'memory' => '24 GB'],
            'sony-alpha-a7-iv-demo' => ['color' => 'Black', 'lens' => 'Body only'],
            'rog-ally-x-demo' => ['color' => 'Black', 'storage' => '1 TB'],
        ];
        $additionalVariants = [
            'iphone-16-pro-demo' => [
                ['sku' => 'IP16P-512-BLK', 'price' => 34_990_000, 'sale_price' => 32_990_000, 'stock' => 12, 'specifications' => ['color' => 'Black Titanium', 'storage' => '512 GB']],
                ['sku' => 'IP16P-1TB-NAT', 'price' => 40_990_000, 'sale_price' => null, 'stock' => 6, 'specifications' => ['color' => 'Natural Titanium', 'storage' => '1 TB']],
            ],
            'galaxy-s25-ultra-demo' => [
                ['sku' => 'S25U-512-BLK', 'price' => 37_490_000, 'sale_price' => 35_490_000, 'stock' => 9, 'specifications' => ['color' => 'Titanium Black', 'storage' => '512 GB']],
                ['sku' => 'S25U-1TB-SIL', 'price' => 44_990_000, 'sale_price' => null, 'stock' => 4, 'specifications' => ['color' => 'Titanium Silver', 'storage' => '1 TB']],
            ],
            'macbook-pro-14-demo' => [
                ['sku' => 'MBP14-48-1TB', 'price' => 59_990_000, 'sale_price' => 56_990_000, 'stock' => 5, 'specifications' => ['color' => 'Silver', 'memory' => '48 GB', 'storage' => '1 TB']],
            ],
            'sony-alpha-a7-iv-demo' => [
                ['sku' => 'A7IV-2870-KIT', 'price' => 67_990_000, 'sale_price' => 64_990_000, 'stock' => 5, 'specifications' => ['color' => 'Black', 'lens' => '28-70 mm kit']],
            ],
            'rog-ally-x-demo' => [
                ['sku' => 'ALLYX-2TB-BLK', 'price' => 25_990_000, 'sale_price' => null, 'stock' => 7, 'specifications' => ['color' => 'Black', 'storage' => '2 TB']],
            ],
        ];

        foreach ($products as $productData) {
            $brand = Brand::query()->where('slug', Str::slug($productData['brand']))->first();
            $category = Category::query()->where('slug', Str::slug($productData['category']))->first();
            $sku = $productData['sku'];
            unset($productData['brand'], $productData['category'], $productData['sku']);

            $product = Product::query()->updateOrCreate(
                ['slug' => $productData['slug']],
                [...$productData, 'brand_id' => $brand->id, 'category_id' => $category->id, 'is_active' => true],
            );

            $sku['specifications'] = [...$sku['specifications'], ...($defaultOptions[$product->slug] ?? [])];
            $product->skus()->updateOrCreate(['is_default' => true], [...$sku, 'is_default' => true]);
            foreach ($additionalVariants[$product->slug] ?? [] as $variant) {
                $product->skus()->updateOrCreate(
                    ['sku' => $variant['sku']],
                    [...$variant, 'is_default' => false],
                );
            }

        }

        $categorySlugs = ['electronics', 'audio', 'wearables', 'smartphones', 'computers', 'cameras', 'gaming'];
        $brandSlugs = [
            'aurora', 'nimbus', 'vertex', 'pulse', 'echowave', 'beatpod', 'chrono', 'vigor', 'orbit',
            ...array_column($brands, 'slug'),
        ];

        Category::query()->whereIn('slug', $categorySlugs)->update(['is_active' => true]);
        Category::query()->whereNotIn('slug', $categorySlugs)->update(['is_active' => false]);
        Brand::query()->whereIn('slug', $brandSlugs)->update(['is_active' => true]);
        Brand::query()->whereNotIn('slug', $brandSlugs)->update(['is_active' => false]);

        $activeProductSlugs = [
            'aurora-laptop-pro-14',
            'nimbus-tablet-air-11',
            'vertex-4k-monitor-27',
            'pulsebuds-pro-anc',
            'echowave-over-ear',
            'beatpod-mini-speaker',
            'chrono-fit-watch-s3',
            'vigor-band-lite',
            'orbit-ring-tracker',
            ...array_column($products, 'slug'),
        ];

        $activeProductIds = Product::query()->whereIn('slug', $activeProductSlugs)->pluck('id');

        Product::query()->whereNotIn('slug', $activeProductSlugs)->get()->each->delete();

        $imageByCategory = [
            'Electronics' => 'electronics.jpg',
            'Audio' => 'audio.jpg',
            'Wearables' => 'wearables.jpg',
            'Smartphones' => 'smartphones.jpg',
            'Computers' => 'electronics.jpg',
            'Cameras' => 'cameras.jpg',
            'Gaming' => 'gaming.jpg',
        ];
        $alternateImages = [
            'iphone-16-pro-demo' => 'smartphones-2.jpg',
            'aurora-laptop-pro-14' => 'computers-2.jpg',
            'macbook-pro-14-demo' => 'computers-2.jpg',
            'sony-alpha-a7-iv-demo' => 'cameras-2.jpg',
            'pulsebuds-pro-anc' => 'audio-2.jpg',
            'echowave-over-ear' => 'audio-2.jpg',
        ];

        Product::query()->with(['category', 'images'])->whereIn('id', $activeProductIds)->get()->each(function (Product $product) use ($imageByCategory, $alternateImages): void {
            $filenames = [0 => $imageByCategory[$product->category->name] ?? $imageByCategory['Electronics']];
            if (isset($alternateImages[$product->slug])) {
                $filenames[1] = $alternateImages[$product->slug];
            }

            foreach ($filenames as $sortOrder => $filename) {
                $path = 'products/catalog/'.$filename;
                if (! Storage::disk('public')->exists($path)) {
                    $contents = file_get_contents(__DIR__.'/data/images/'.$filename);
                    Storage::disk('public')->put($path, $contents);
                }
                $product->images()->updateOrCreate(
                    ['sort_order' => $sortOrder],
                    [
                        'path' => $path,
                        'disk' => 'public',
                        'alt_text' => $product->name.' - view '.($sortOrder + 1),
                    ],
                );
            }
        });
    }

    /**
     * @param  array<int, string>  $highlights
     * @return array<string, mixed>
     */
    private function product(
        string $brand,
        string $category,
        string $name,
        string $slug,
        string $description,
        int $price,
        ?int $salePrice,
        int $stock,
        array $highlights,
    ): array {
        return [
            'brand' => $brand,
            'category' => $category,
            'name' => $name,
            'slug' => $slug,
            'description' => $description,
            'tag' => $salePrice ? 'Deal' : null,
            'featured' => false,
            'highlights' => $highlights,
            'sold' => 0,
            'sku' => [
                'sku' => 'CCQ-'.strtoupper(substr(sha1($slug), 0, 10)),
                'specifications' => array_combine($highlights, $highlights),
                'price' => $price,
                'sale_price' => $salePrice,
                'stock' => $stock,
            ],
        ];
    }
}
