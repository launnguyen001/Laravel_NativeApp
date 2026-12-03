<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Product;
use App\Models\SupportMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Redis;
use Mockery;
use Tests\TestCase;

class ApiEndpointsTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }

    public function test_health_endpoint_reports_ok(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok');
    }

    public function test_auth_register_login_me_and_logout(): void
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'New Customer',
            'email' => 'new@example.com',
            'password' => 'secret123',
            'phone' => '0900000000',
        ])->assertCreated()
            ->assertJsonPath('data.email', 'new@example.com')
            ->assertJsonPath('data.role', 'user');

        $this->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $register->json('data.id'));

        $this->postJson('/api/v1/auth/logout')->assertOk();

        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $this->postJson('/api/v1/auth/login', [
            'email' => 'new@example.com',
            'password' => 'secret123',
        ])->assertOk()
            ->assertJsonPath('data.email', 'new@example.com');
    }

    public function test_profile_can_be_viewed_and_updated(): void
    {
        $user = User::factory()->create(['phone' => '0900000000']);

        $this->actingAs($user)
            ->getJson('/api/v1/profile')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email);

        $this->actingAs($user)
            ->patchJson('/api/v1/profile', [
                'name' => 'Updated Name',
                'email' => 'updated@example.com',
                'phone' => '0911111111',
                'avatar_color' => '#123456',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated Name')
            ->assertJsonPath('data.email', 'updated@example.com')
            ->assertJsonPath('data.avatar_color', '#123456');
    }

    public function test_addresses_and_payment_cards_can_be_managed(): void
    {
        $user = User::factory()->create();
        $payload = [
            'label' => 'Home',
            'name' => $user->name,
            'phone' => '0900000000',
            'line1' => '1280 Market Street',
            'line2' => 'Apt 4B',
            'city' => 'San Francisco',
            'state' => 'CA',
            'zip' => '94102',
            'is_default' => true,
        ];

        $addressId = $this->actingAs($user)
            ->postJson('/api/v1/addresses', $payload)
            ->assertCreated()
            ->assertJsonPath('data.is_default', true)
            ->json('data.id');

        $this->actingAs($user)
            ->getJson('/api/v1/addresses')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($user)
            ->patchJson("/api/v1/addresses/{$addressId}", [
                ...$payload,
                'label' => 'Office',
            ])
            ->assertOk()
            ->assertJsonPath('data.label', 'Office');

        $this->actingAs($user)
            ->patchJson("/api/v1/addresses/{$addressId}/default")
            ->assertOk()
            ->assertJsonPath('data.is_default', true);

        $this->actingAs($user)
            ->deleteJson("/api/v1/addresses/{$addressId}")
            ->assertNoContent();

        $cardId = $this->actingAs($user)
            ->postJson('/api/v1/payment-cards', [
                'brand' => 'Visa',
                'last4' => '4242',
                'holder' => 'TEST CUSTOMER',
                'expiry' => '09/28',
                'color' => '#1D4ED8',
                'is_default' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.is_default', true)
            ->json('data.id');

        $this->actingAs($user)
            ->getJson('/api/v1/payment-cards')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($user)
            ->patchJson("/api/v1/payment-cards/{$cardId}/default")
            ->assertOk()
            ->assertJsonPath('data.is_default', true);

        $this->actingAs($user)
            ->deleteJson("/api/v1/payment-cards/{$cardId}")
            ->assertNoContent();
    }

    public function test_wishlist_and_reviews_are_backed_by_the_api(): void
    {
        $user = User::factory()->create();
        $product = $this->makeProduct();

        $this->actingAs($user)
            ->postJson('/api/v1/wishlist', ['product_id' => $product->id])
            ->assertCreated()
            ->assertJsonPath('data.product.id', $product->id)
            ->assertJsonPath('data.product.reviews_count', 0);

        $this->actingAs($user)
            ->getJson('/api/v1/wishlist')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->actingAs($user)
            ->postJson("/api/v1/products/{$product->id}/reviews", [
                'rating' => 5,
                'text' => 'Excellent product, exactly as described.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.user.name', $user->name);

        $this->getJson("/api/v1/products/{$product->id}/reviews")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.rating', 5);

        $this->assertDatabaseHas('reviews', [
            'user_id' => $user->id,
            'product_id' => $product->id,
            'rating' => 5,
        ]);

        $this->actingAs($user)
            ->deleteJson("/api/v1/wishlist/{$product->id}")
            ->assertOk();

        $this->assertDatabaseMissing('wishlist_items', [
            'user_id' => $user->id,
            'product_id' => $product->id,
        ]);
    }

    public function test_notifications_and_support_messages_are_backed_by_the_api(): void
    {
        $user = User::factory()->create();
        $notification = Notification::factory()->for($user)->unread()->create([
            'title' => 'Order shipped',
        ]);

        $this->actingAs($user)
            ->getJson('/api/v1/notifications')
            ->assertOk()
            ->assertJsonPath('unread', 1)
            ->assertJsonPath('data.0.title', 'Order shipped');

        $this->actingAs($user)
            ->patchJson("/api/v1/notifications/{$notification->id}/read")
            ->assertOk()
            ->assertJsonPath('data.read', true);

        $this->actingAs($user)
            ->patchJson('/api/v1/notifications/read-all')
            ->assertOk();

        $this->actingAs($user)
            ->postJson('/api/v1/support', ['text' => 'Where is my order?'])
            ->assertCreated()
            ->assertJsonCount(2, 'data');

        $this->actingAs($user)
            ->getJson('/api/v1/support')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.from', SupportMessage::FROM_USER);
    }

    public function test_coupons_are_publicly_validated_and_admin_manageable(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $coupon = Coupon::query()->create([
            'code' => 'WELCOME10',
            'type' => Coupon::TYPE_PERCENT,
            'value' => 10,
            'min_spend' => 50,
            'label' => '10% off',
            'active' => true,
        ]);

        $this->getJson('/api/v1/coupons')
            ->assertOk()
            ->assertJsonPath('data.0.code', 'WELCOME10');

        $this->postJson('/api/v1/coupons/validate', [
            'code' => 'welcome10',
            'subtotal' => 100,
        ])->assertOk()
            ->assertJsonPath('data.code', 'WELCOME10')
            ->assertJsonPath('discount', 10);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/coupons')
            ->assertOk()
            ->assertJsonPath('data.0.code', 'WELCOME10');

        $created = $this->actingAs($admin)
            ->postJson('/api/v1/admin/coupons', [
                'code' => 'SPRING15',
                'type' => Coupon::TYPE_FIXED,
                'value' => 15,
                'min_spend' => 75,
                'label' => 'Spring sale',
                'active' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.code', 'SPRING15');

        $createdId = $created->json('data.id');

        $this->actingAs($admin)
            ->putJson("/api/v1/admin/coupons/{$createdId}", [
                'code' => 'SPRING15',
                'type' => Coupon::TYPE_FIXED,
                'value' => 20,
                'min_spend' => 75,
                'label' => 'Spring sale updated',
                'active' => true,
            ])
            ->assertOk()
            ->assertJsonPath('data.value', '20.00');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/coupons/{$createdId}/toggle")
            ->assertOk()
            ->assertJsonPath('data.active', false);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/admin/coupons/{$createdId}")
            ->assertNoContent();

        $this->assertDatabaseMissing('coupons', ['id' => $createdId]);
        $this->assertDatabaseHas('coupons', ['id' => $coupon->id]);
    }

    public function test_checkout_uses_server_totals_coupons_and_timestamps(): void
    {
        Redis::shouldReceive('eval')->andThrow(new \RuntimeException('Redis down'));
        Redis::shouldReceive('set')->andReturn(true);
        Redis::shouldReceive('get')->andReturn(null);

        $user = User::factory()->create();
        $product = $this->makeProduct(stock: 10, price: 1000000);

        Coupon::query()->create([
            'code' => 'TENOFF',
            'type' => Coupon::TYPE_PERCENT,
            'value' => 10,
            'min_spend' => 0,
            'label' => '10% off',
            'active' => true,
        ]);

        $response = $this->actingAs($user)
            ->withSession(['cart' => [$product->id => 2]])
            ->postJson('/api/v1/checkout', [
                'customer_name' => $user->name,
                'customer_email' => $user->email,
                'customer_phone' => '0900000000',
                'shipping_address' => '1280 Market Street, San Francisco, CA 94102',
                'note' => 'Leave at the door',
                'shipping_method' => 'express',
                'payment_label' => 'Visa •••• 4242',
                'coupon_code' => 'TENOFF',
                'address' => [
                    'label' => 'Home',
                    'name' => $user->name,
                    'phone' => '0900000000',
                    'line1' => '1280 Market Street',
                    'line2' => 'Apt 4B',
                    'city' => 'San Francisco',
                    'state' => 'CA',
                    'zip' => '94102',
                    'country' => 'United States',
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('data.user_id', $user->id)
            ->assertJsonPath('data.subtotal', '2000000.00')
            ->assertJsonPath('data.discount', '200000.00')
            ->assertJsonPath('data.shipping_fee', '60000.00')
            ->assertJsonPath('data.tax', '144000.00')
            ->assertJsonPath('data.total', '2004000.00')
            ->assertJsonPath('data.shipping_method', 'express')
            ->assertJsonPath('data.payment_label', 'Visa •••• 4242')
            ->assertJsonPath('data.address_snapshot.city', 'San Francisco');

        $orderId = $response->json('data.id');

        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'status' => Order::STATUS_PENDING,
            'payment_label' => 'Visa •••• 4242',
        ]);

        $this->actingAs($user)
            ->getJson('/api/v1/orders')
            ->assertOk()
            ->assertJsonPath('data.0.id', $orderId)
            ->assertJsonPath('data.0.user_id', $user->id);

        $this->actingAs($user)
            ->patchJson("/api/v1/orders/{$orderId}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', Order::STATUS_CANCELLED);

        $this->assertSame(10, $product->fresh()->defaultSku->stock);
        $this->assertNotNull(Order::query()->findOrFail($orderId)->cancelled_at);
    }

    public function test_admin_can_manage_users_products_and_order_statuses(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $customer = User::factory()->create();
        $product = $this->makeProduct(stock: 5, price: 80);
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'status' => Order::STATUS_PENDING,
        ]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/users')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/{$customer->id}/role", ['role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.role', 'admin');

        $created = $this->actingAs($admin)
            ->postJson('/api/v1/admin/products', [
                'name' => 'API Created Product',
                'brand' => 'Test Brand',
                'category' => 'Test Category',
                'description' => 'Created through the admin API.',
                'sku' => 'API-0001',
                'price' => 59.99,
                'stock' => 12,
                'is_active' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'API Created Product')
            ->assertJsonPath('data.price', '59.99');

        $createdId = $created->json('data.id');

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/products')
            ->assertOk()
            ->assertJsonFragment(['id' => $createdId]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/orders')
            ->assertOk()
            ->assertJsonFragment(['id' => $order->id]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/orders/{$order->id}/status", [
                'status' => Order::STATUS_CONFIRMED,
            ])
            ->assertOk()
            ->assertJsonPath('data.status', Order::STATUS_CONFIRMED)
            ->assertJsonPath('data.user_id', $customer->id);

        $this->assertDatabaseHas('products', ['id' => $product->id]);
        $this->assertNotNull($order->fresh()->confirmed_at);
    }

    public function test_storefront_returns_catalog_and_related_products(): void
    {
        $product = $this->makeProduct(stock: 8, price: 45);
        $related = $this->makeProduct(stock: 9, price: 55, categoryId: $product->category_id);

        $this->getJson('/api/v1/storefront/home')
            ->assertOk()
            ->assertJsonCount(2, 'products.data')
            ->assertJsonFragment(['id' => $product->id]);

        $this->getJson("/api/v1/storefront/products/{$product->slug}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonFragment(['id' => $related->id]);
    }

    private function makeProduct(int $stock = 20, float $price = 100, ?int $categoryId = null): Product
    {
        $brand = Brand::query()->create([
            'name' => 'Brand '.uniqid(),
            'slug' => 'brand-'.uniqid(),
            'is_active' => true,
        ]);

        $category = $categoryId
            ? Category::query()->findOrFail($categoryId)
            : Category::query()->create([
                'name' => 'Category '.uniqid(),
                'slug' => 'category-'.uniqid(),
                'is_active' => true,
            ]);

        $product = Product::query()->create([
            'brand_id' => $brand->id,
            'category_id' => $category->id,
            'name' => 'Product '.uniqid(),
            'slug' => 'product-'.uniqid(),
            'description' => 'Test product',
            'is_active' => true,
        ]);

        $product->skus()->create([
            'sku' => 'SKU-'.uniqid(),
            'price' => $price,
            'stock' => $stock,
            'is_default' => true,
        ]);

        return $product->fresh(['brand', 'category', 'defaultSku']);
    }
}
