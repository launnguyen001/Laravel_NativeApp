<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminShopTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_open_the_shop_management_page(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->get('/admin/shop')
            ->assertOk()
            ->assertSee('Quản lý Catalog')
            ->assertSee('id="panel"', false);
    }

    public function test_guest_is_redirected_from_the_shop_management_page(): void
    {
        $this->get('/admin/shop')->assertRedirect('/login');
    }

    public function test_non_admin_cannot_open_the_shop_management_page(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)->get('/admin/shop')->assertForbidden();
    }

    public function test_catalog_index_endpoints_work_without_a_sort_parameter(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        foreach (['brands', 'categories', 'products'] as $resource) {
            $this->actingAs($admin)
                ->getJson("/api/v1/admin/{$resource}")
                ->assertOk()
                ->assertJsonStructure([
                    'data',
                    'meta' => ['current_page', 'last_page', 'per_page', 'total'],
                ]);
        }
    }

    public function test_admin_can_manage_brands_through_the_catalog_api(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $create = $this->actingAs($admin)->postJson('/api/v1/admin/brands', [
            'name' => 'UI Test Brand',
            'slug' => null,
            'is_active' => true,
        ])->assertCreated()->assertJsonPath('data.slug', 'ui-test-brand');

        $brandId = $create->json('data.id');

        $this->actingAs($admin)->putJson("/api/v1/admin/brands/{$brandId}", [
            'name' => 'UI Test Brand Edited',
            'slug' => 'ui-test-brand',
            'is_active' => false,
        ])->assertOk()->assertJsonPath('data.name', 'UI Test Brand Edited');

        $this->actingAs($admin)->postJson('/api/v1/admin/brands', [
            'name' => 'UI Test Brand',
            'slug' => null,
        ])->assertCreated()->assertJsonPath('data.slug', 'ui-test-brand-2');

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/brands/{$brandId}")
            ->assertNoContent();

        $this->assertSoftDeleted('brands', ['id' => $brandId]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/brands/{$brandId}/restore")
            ->assertOk();

        $this->assertDatabaseHas('brands', [
            'id' => $brandId,
            'deleted_at' => null,
        ]);
    }

    public function test_admin_can_create_a_product_without_sending_a_slug(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $brand = Brand::factory()->create();
        $category = Category::factory()->create();

        $create = $this->actingAs($admin)->postJson('/api/v1/admin/products', [
            'name' => 'UI Test Product',
            'sku' => 'UI-TEST-1',
            'brand_id' => $brand->id,
            'category_id' => $category->id,
            'price' => '100000',
            'sale_price' => null,
            'stock' => 5,
            'description' => null,
            'is_active' => true,
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'ui-test-product')
            ->assertJsonPath('data.image', null)
            ->assertJsonPath('data.brand_id', $brand->id)
            ->assertJsonPath('data.category_id', $category->id);

        $productId = $create->json('data.id');

        $this->actingAs($admin)->putJson("/api/v1/admin/products/{$productId}", [
            'name' => 'UI Test Product Edited',
            'sku' => 'UI-TEST-1',
            'brand_id' => $brand->id,
            'category_id' => $category->id,
            'price' => '100000',
            'sale_price' => '90000',
            'stock' => 3,
            'description' => null,
            'is_active' => true,
        ])->assertOk()
            ->assertJsonPath('data.name', 'UI Test Product Edited')
            ->assertJsonPath('data.slug', 'ui-test-product')
            ->assertJsonPath('data.image', null)
            ->assertJsonPath('data.stock', 3);
    }

    public function test_admin_can_upload_multiple_product_images_and_replace_one(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['is_admin' => true]);
        $brand = Brand::factory()->create();
        $category = Category::factory()->create();
        $samplePhoto = file_get_contents(database_path('seeders/data/images/audio.jpg'));

        $created = $this->actingAs($admin)->post('/api/v1/admin/products', [
            'name' => 'Photo Gallery Product',
            'sku' => 'PHOTO-GALLERY-1',
            'brand_id' => $brand->id,
            'category_id' => $category->id,
            'price' => 100,
            'stock' => 2,
            'images' => [
                UploadedFile::fake()->createWithContent('front.jpg', $samplePhoto),
                UploadedFile::fake()->createWithContent('back.jpg', $samplePhoto),
            ],
        ])->assertCreated()->assertJsonCount(2, 'data.images');

        $productId = $created->json('data.id');
        $firstImageId = $created->json('data.images.0.id');
        $storedPath = Product::query()->findOrFail($productId)->images()->firstOrFail()->path;
        Storage::disk('public')->assertExists($storedPath);

        $updated = $this->actingAs($admin)->post("/api/v1/admin/products/{$productId}", [
            '_method' => 'PUT',
            'remove_image_ids' => [$firstImageId],
            'images' => [UploadedFile::fake()->createWithContent('alternate.jpg', $samplePhoto)],
        ])->assertOk()
            ->assertJsonCount(2, 'data.images')
            ->assertJsonPath('data.name', 'Photo Gallery Product');

        $this->assertDatabaseMissing('product_images', ['id' => $firstImageId]);
        Storage::disk('public')->assertMissing($storedPath);
        $this->assertCount(2, $updated->json('data.images'));
    }

    public function test_non_admin_cannot_use_the_catalog_api(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->getJson('/api/v1/admin/brands')
            ->assertForbidden();

        $this->actingAs($user)
            ->postJson('/api/v1/admin/brands', ['name' => 'Nope'])
            ->assertForbidden();

        $this->assertDatabaseCount('brands', 0);
    }

    public function test_brand_still_referenced_by_a_product_cannot_be_force_deleted_via_api(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $brand = Brand::factory()->create();
        Product::factory()->create(['brand_id' => $brand->id]);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/brands/{$brand->id}/force")
            ->assertStatus(409);
    }

    public function test_all_redesigned_admin_web_pages_render_successfully(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $order = Order::factory()->create(['user_id' => $admin->id]);

        $this->get('/login')
            ->assertOk()
            ->assertSee('CCQ Admin Console');

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Tổng quan hệ thống')
            ->assertSee('Thùng rác');

        $this->actingAs($admin)
            ->get('/admin/shop')
            ->assertOk()
            ->assertSee('Quản lý Catalog')
            ->assertSee('Sản phẩm & SKU', false)
            ->assertSee('Thùng rác');

        $this->actingAs($admin)
            ->get('/admin/orders')
            ->assertOk()
            ->assertSee('Quản lý đơn hàng');

        $this->actingAs($admin)
            ->get("/admin/orders/{$order->id}")
            ->assertOk()
            ->assertSee('Chi tiết đơn hàng');
    }
}
