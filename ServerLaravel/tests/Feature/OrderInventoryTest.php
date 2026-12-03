<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\Services\InsufficientStockException;
use App\Services\InventoryService;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Redis;
use Illuminate\Validation\ValidationException;
use Mockery;
use Tests\TestCase;

class OrderInventoryTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        OrderItem::flushEventListeners();
        Order::flushEventListeners();
        Mockery::close();
        parent::tearDown();
    }

    public function test_place_order_successfully(): void
    {
        [$user, $product] = $this->prepareOrder(10);

        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 2],
        ]);

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => Order::STATUS_PENDING]);
        $this->assertDatabaseHas('order_items', ['order_id' => $order->id, 'product_id' => $product->id, 'quantity' => 2]);
        $this->assertSame(8, $product->fresh()->defaultSku->stock);
    }

    public function test_place_order_fails_when_quantity_exceeds_stock(): void
    {
        [$user, $product] = $this->prepareOrder(1);

        try {
            app(OrderService::class)->place($user, $this->customer(), [
                ['product_id' => $product->id, 'quantity' => 2],
            ]);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('stock', $e->errors());
        }

        $this->assertSame(1, $product->fresh()->defaultSku->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_place_order_fails_for_zero_or_negative_quantity(): void
    {
        [$user, $product] = $this->prepareOrder(5);

        try {
            app(OrderService::class)->place($user, $this->customer(), [
                ['product_id' => $product->id, 'quantity' => 0],
            ]);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('quantity', $e->errors());
        }

        try {
            app(OrderService::class)->place($user, $this->customer(), [
                ['product_id' => $product->id, 'quantity' => -1],
            ]);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('quantity', $e->errors());
        }

        $this->assertSame(5, $product->fresh()->defaultSku->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_redis_unavailable_falls_back_to_database_reservation(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        Redis::shouldReceive('eval')->andThrow(new \RuntimeException('Redis down'));
        Redis::shouldReceive('set')->andReturn(true);
        Redis::shouldReceive('get')->andReturn(null);

        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 2],
        ], 'idem-fallback-1');

        $this->assertNotNull($order->id);
        $this->assertSame(3, $product->fresh()->defaultSku->stock);
    }

    public function test_redis_key_missing_is_synced_and_reserved(): void
    {
        [$user, $product] = $this->prepareOrder(5);

        Redis::shouldReceive('get')->andReturn(null);
        Redis::shouldReceive('set')->andReturn(true);
        Redis::shouldReceive('eval')
            ->andReturn(-2, 3, 1);

        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 2],
        ]);

        $this->assertNotNull($order->id);
        $this->assertSame(3, $product->fresh()->defaultSku->stock);
    }

    public function test_database_failure_after_reserve_releases_stock(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $sku = $product->defaultSku;

        $inventory = Mockery::mock(InventoryService::class);
        $inventory->shouldReceive('reserveSku')->once()->with($product->id, $sku->id, 1, Mockery::type('string'))
            ->andReturnUsing(fn ($productId, $skuId, $quantity, $reservationId) => [
                'mode' => InventoryService::MODE_DB,
                'remaining' => 4,
                'reservation_id' => $reservationId,
            ]);
        $inventory->shouldReceive('releaseSku')->once()->with($product->id, $sku->id, 1, Mockery::type('string'))->andReturnNull();

        $service = new class($inventory) extends OrderService
        {
            public function __construct(InventoryService $inventory)
            {
                parent::__construct($inventory);
            }
        };

        OrderItem::creating(function () {
            throw new \RuntimeException('DB fail');
        });

        try {
            $service->place($user, $this->customer(), [['product_id' => $product->id, 'quantity' => 1]], 'idem-db-fail');
            $this->fail('Expected exception');
        } catch (\RuntimeException $e) {
            $this->assertSame('DB fail', $e->getMessage());
        }

        $this->assertSame(5, $product->fresh()->defaultSku->stock);
        $this->assertDatabaseCount('orders', 0);
    }

    public function test_customer_can_cancel_pending_order_and_stock_is_restored_once(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 2],
        ], 'idem-cancel-1');

        $this->assertSame(3, $product->fresh()->defaultSku->stock);

        app(OrderService::class)->transition($order, Order::STATUS_CANCELLED, $user);
        $this->assertSame(5, $product->fresh()->defaultSku->stock);

        $cancelledAgain = app(OrderService::class)->transition($order->fresh(), Order::STATUS_CANCELLED, $user);
        $this->assertSame(Order::STATUS_CANCELLED, $cancelledAgain->status);
        $this->assertSame(5, $product->fresh()->defaultSku->stock);
    }

    public function test_customer_cannot_cancel_confirmed_order(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $admin = User::factory()->create(['is_admin' => true]);
        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 2],
        ], 'idem-confirmed');

        $order = app(OrderService::class)->transition($order, Order::STATUS_CONFIRMED, $admin);
        $this->assertSame(Order::STATUS_CONFIRMED, $order->status);

        try {
            app(OrderService::class)->transition($order->fresh(), Order::STATUS_CANCELLED, $user);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('status', $e->errors());
        }

        $this->assertSame(Order::STATUS_CONFIRMED, $order->fresh()->status);
        $this->assertSame(3, $product->fresh()->defaultSku->stock);
    }

    public function test_customer_cannot_cancel_shipping_order(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $admin = User::factory()->create(['is_admin' => true]);
        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 1],
        ], 'idem-shipping');

        $order = app(OrderService::class)->transition($order, Order::STATUS_CONFIRMED, $admin);
        $order = app(OrderService::class)->transition($order, Order::STATUS_SHIPPING, $admin);

        $this->expectException(ValidationException::class);
        app(OrderService::class)->transition($order->fresh(), Order::STATUS_CANCELLED, $user);
    }

    public function test_admin_can_cancel_confirmed_order_but_not_shipping(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $admin = User::factory()->create(['is_admin' => true]);
        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 1],
        ], 'idem-admin-cancel');

        $order = app(OrderService::class)->transition($order, Order::STATUS_CONFIRMED, $admin);
        $order = app(OrderService::class)->transition($order, Order::STATUS_CANCELLED, $admin);
        $this->assertSame(Order::STATUS_CANCELLED, $order->status);
        $this->assertSame(5, $product->fresh()->defaultSku->stock);

        [$user2, $product2] = $this->prepareOrder(3);
        $order2 = app(OrderService::class)->place($user2, $this->customer(), [['product_id' => $product2->id, 'quantity' => 1]], 'idem-admin-shipping');
        $order2 = app(OrderService::class)->transition($order2, Order::STATUS_CONFIRMED, $admin);
        $order2 = app(OrderService::class)->transition($order2, Order::STATUS_SHIPPING, $admin);

        try {
            app(OrderService::class)->transition($order2, Order::STATUS_CANCELLED, $admin);
            $this->fail('Expected ValidationException');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('status', $e->errors());
        }
        $this->assertSame(Order::STATUS_SHIPPING, $order2->fresh()->status);
        $this->assertSame(2, $product2->fresh()->defaultSku->stock);
    }

    public function test_idempotent_place_does_not_create_duplicate_order(): void
    {
        [$user, $product] = $this->prepareOrder(10);

        $service = app(OrderService::class);
        $payload = [['product_id' => $product->id, 'quantity' => 2]];
        $a = $service->place($user, $this->customer(), $payload, 'same-key');
        $b = $service->place($user, $this->customer(), $payload, 'same-key');

        $this->assertSame($a->id, $b->id);
        $this->assertDatabaseCount('orders', 1);
        $this->assertSame(8, $product->fresh()->defaultSku->stock);
    }

    public function test_redis_failure_after_db_commit_does_not_break_cancelled_order(): void
    {
        [$user, $product] = $this->prepareOrder(5);
        $order = app(OrderService::class)->place($user, $this->customer(), [
            ['product_id' => $product->id, 'quantity' => 1],
        ], 'idem-redis-post-commit');

        Redis::shouldReceive('set')->andThrow(new \RuntimeException('Redis down'));
        Redis::shouldReceive('eval')->andThrow(new \RuntimeException('Redis down'));

        $updated = app(OrderService::class)->transition($order->fresh(), Order::STATUS_CANCELLED, $user);

        $this->assertSame(Order::STATUS_CANCELLED, $updated->status);
        $this->assertSame(5, $product->fresh()->defaultSku->stock);
    }

    public function test_insufficient_stock_exception_has_distinct_type(): void
    {
        $this->expectException(InsufficientStockException::class);
        $inventory = new InventoryService;
        Redis::shouldReceive('eval')->andThrow(new \RuntimeException('down'));
        Redis::shouldReceive('set')->andReturn(true);

        $product = $this->makeProduct(1);
        $inventory->reserve($product->id, 2, 'r1');
    }

    /**
     * @return array{0:User,1:Product}
     */
    private function prepareOrder(int $stock): array
    {
        $user = User::factory()->create();
        $product = $this->makeProduct($stock);

        return [$user, $product];
    }

    private function makeProduct(int $stock): Product
    {
        $brand = Brand::query()->create(['name' => 'B'.uniqid(), 'slug' => 'b'.uniqid(), 'is_active' => true]);
        $category = Category::query()->create(['name' => 'C'.uniqid(), 'slug' => 'c'.uniqid(), 'is_active' => true]);

        $product = Product::query()->create([
            'brand_id' => $brand->id,
            'category_id' => $category->id,
            'name' => 'P'.uniqid(),
            'slug' => 'p'.uniqid(),
            'description' => 'd',
            'is_active' => true,
        ]);
        $product->skus()->create([
            'sku' => 'SKU'.uniqid(),
            'price' => 100,
            'stock' => $stock,
            'is_default' => true,
        ]);

        return $product;
    }

    /**
     * @return array<string, string|null>
     */
    private function customer(): array
    {
        return [
            'customer_name' => 'Test',
            'customer_email' => 't@example.com',
            'customer_phone' => '0900000000',
            'shipping_address' => 'Addr',
            'note' => null,
        ];
    }
}
