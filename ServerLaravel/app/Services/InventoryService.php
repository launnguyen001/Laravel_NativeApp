<?php

namespace App\Services;

use App\Models\InventoryReservation;
use App\Models\Product;
use App\Models\Sku;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redis;
use Throwable;

class InventoryService
{
    public const MODE_REDIS = 'redis';

    public const MODE_DB = 'db';

    private const STOCK_KEY_PREFIX = 'product:stock:';

    private const RESERVATION_KEY_PREFIX = 'inventory:reservation:';

    private const RESERVE_SCRIPT = <<<'LUA'
local stockKey = KEYS[1]
local reservationKey = KEYS[2]
local qty = tonumber(ARGV[1])
local ttl = tonumber(ARGV[2])

if redis.call('EXISTS', reservationKey) == 1 then
    local existing = redis.call('GET', stockKey)
    if existing then return tonumber(existing) end
    return -3
end

local stock = redis.call('GET', stockKey)
if not stock then
    return -2
end
stock = tonumber(stock)
if stock < qty then
    return -1
end

local remaining = stock - qty
redis.call('SET', stockKey, remaining)
redis.call('SET', reservationKey, cjson.encode({qty = qty, status = 'reserved'}), 'EX', ttl)
return remaining
LUA;

    private const RELEASE_SCRIPT = <<<'LUA'
local stockKey = KEYS[1]
local reservationKey = KEYS[2]
local qty = tonumber(ARGV[1])

local reservation = redis.call('GET', reservationKey)
if not reservation then
    return 1
end

local stock = redis.call('GET', stockKey)
if not stock then
    redis.call('DEL', reservationKey)
    return -2
end

local newStock = tonumber(stock) + qty
redis.call('SET', stockKey, newStock)
redis.call('DEL', reservationKey)
return newStock
LUA;

    private const CONFIRM_SCRIPT = <<<'LUA'
local reservationKey = KEYS[1]
if redis.call('EXISTS', reservationKey) == 1 then
    redis.call('DEL', reservationKey)
    return 1
end
return 0
LUA;

    private const INCR_IF_EXISTS_SCRIPT = <<<'LUA'
local stockKey = KEYS[1]
local qty = tonumber(ARGV[1])
local stock = redis.call('GET', stockKey)
if not stock then
    return -2
end
return redis.call('INCRBY', stockKey, qty)
LUA;

    public function stockKey(int $productId): string
    {
        return self::STOCK_KEY_PREFIX.$productId;
    }

    public function reservationKey(string $reservationId): string
    {
        return self::RESERVATION_KEY_PREFIX.$reservationId;
    }

    public function syncStock(int $productId, int $stock): void
    {
        if ($stock < 0) {
            $stock = 0;
        }

        try {
            Redis::set($this->stockKey($productId), $stock);
        } catch (Throwable $e) {
            report($e);
        }
    }

    public function syncStockFromDatabase(int $productId): void
    {
        $stock = Sku::query()->where('product_id', $productId)->where('is_default', true)->value('stock');
        if ($stock !== null) {
            $this->syncStock($productId, (int) $stock);
        }
    }

    public function incrementIfExists(int $productId, int $quantity): void
    {
        $this->assertValidQuantity($quantity);

        try {
            $result = (int) Redis::eval(self::INCR_IF_EXISTS_SCRIPT, 1, $this->stockKey($productId), $quantity);
            if ($result === -2) {
                $this->syncStockFromDatabase($productId);
            }
        } catch (Throwable $e) {
            report($e);
        }
    }

    /** Reserve stock for the exact selected variant instead of only the default SKU. */
    public function reserveSku(int $productId, int $skuId, int $quantity, string $reservationId): array
    {
        $this->assertValidQuantity($quantity);

        return DB::transaction(function () use ($productId, $skuId, $quantity, $reservationId): array {
            $existing = InventoryReservation::query()
                ->where('reservation_id', $reservationId)
                ->where('product_id', $productId)
                ->where('sku_id', $skuId)
                ->lockForUpdate()
                ->first();

            if ($existing && in_array($existing->status, ['reserved', 'committed'], true)) {
                $stock = Sku::query()->whereKey($skuId)->value('stock');

                return ['mode' => self::MODE_DB, 'remaining' => (int) ($stock ?? 0), 'reservation_id' => $reservationId];
            }

            $updated = Sku::query()
                ->whereKey($skuId)
                ->where('product_id', $productId)
                ->whereHas('product', fn ($query) => $query->where('is_active', true))
                ->where('stock', '>=', $quantity)
                ->decrement('stock', $quantity);

            if ($updated < 1) {
                throw new InsufficientStockException('Biến thể đã chọn không đủ tồn kho.');
            }

            InventoryReservation::query()->updateOrCreate(
                ['reservation_id' => $reservationId, 'product_id' => $productId, 'sku_id' => $skuId],
                ['quantity' => $quantity, 'status' => 'reserved', 'expires_at' => now()->addHour()],
            );

            return [
                'mode' => self::MODE_DB,
                'remaining' => (int) Sku::query()->whereKey($skuId)->value('stock'),
                'reservation_id' => $reservationId,
            ];
        }, 3);
    }

    public function releaseSku(int $productId, int $skuId, int $quantity, string $reservationId): void
    {
        $this->assertValidQuantity($quantity);
        DB::transaction(function () use ($productId, $skuId, $quantity, $reservationId): void {
            $reservation = InventoryReservation::query()
                ->where('reservation_id', $reservationId)
                ->where('product_id', $productId)
                ->where('sku_id', $skuId)
                ->lockForUpdate()
                ->first();

            if (! $reservation || $reservation->status !== 'reserved') {
                return;
            }

            Sku::query()->whereKey($skuId)->where('product_id', $productId)->increment('stock', $quantity);
            $reservation->update(['status' => 'released']);
        }, 3);
    }

    public function confirmSku(string $reservationId, int $productId, int $skuId): void
    {
        InventoryReservation::query()
            ->where('reservation_id', $reservationId)
            ->where('product_id', $productId)
            ->where('sku_id', $skuId)
            ->where('status', 'reserved')
            ->update(['status' => 'committed']);
    }

    /**
     * @return array{mode:string,remaining:int|null,reservation_id:string}
     */
    public function reserve(int $productId, int $quantity, string $reservationId): array
    {
        $this->assertValidQuantity($quantity);

        $existing = InventoryReservation::query()
            ->where('reservation_id', $reservationId)
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            if (in_array($existing->status, ['reserved', 'committed'], true)) {
                $stock = Sku::query()->where('product_id', $productId)->where('is_default', true)->value('stock');

                return ['mode' => self::MODE_DB, 'remaining' => $stock !== null ? (int) $stock : null, 'reservation_id' => $reservationId];
            }

            if ($existing->status === 'released') {
                throw new InventoryException('Reservation đã được release trước đó.');
            }
        }

        try {
            $remaining = $this->reserveInRedis($productId, $quantity, $reservationId);
            $this->recordReservation($reservationId, $productId, $quantity, 'reserved');

            return ['mode' => self::MODE_REDIS, 'remaining' => $remaining, 'reservation_id' => $reservationId];
        } catch (InsufficientStockException|InvalidQuantityException $e) {
            throw $e;
        } catch (Throwable $e) {
            report($e);
            $remaining = $this->reserveInDatabase($productId, $quantity, $reservationId);

            return ['mode' => self::MODE_DB, 'remaining' => $remaining, 'reservation_id' => $reservationId];
        }
    }

    public function release(int $productId, int $quantity, string $reservationId, string $mode = self::MODE_REDIS): void
    {
        $this->assertValidQuantity($quantity);

        $reservation = InventoryReservation::query()
            ->where('reservation_id', $reservationId)
            ->where('product_id', $productId)
            ->first();

        if (! $reservation) {
            return;
        }

        if (in_array($reservation->status, ['released', 'committed'], true)) {
            return;
        }

        if ($mode === self::MODE_DB) {
            DB::transaction(function () use ($productId, $quantity, $reservation) {
                $locked = InventoryReservation::query()->whereKey($reservation->id)->lockForUpdate()->first();
                if (! $locked || $locked->status !== 'reserved') {
                    return;
                }
                Sku::query()->where('product_id', $productId)->where('is_default', true)->increment('stock', $quantity);
                $locked->status = 'released';
                $locked->save();
            }, 3);

            $this->incrementIfExists($productId, $quantity);

            return;
        }

        try {
            $result = (int) Redis::eval(
                self::RELEASE_SCRIPT,
                2,
                $this->stockKey($productId),
                $this->reservationKey($reservationId),
                $quantity
            );

            if ($result === -2) {
                $this->syncStockFromDatabase($productId);
            }

            $reservation->status = 'released';
            $reservation->save();
        } catch (Throwable $e) {
            report($e);
            throw new InventoryException('Không thể hoàn trả reservation trên Redis.', 0, $e);
        }
    }

    public function confirm(string $reservationId, int $productId): void
    {
        $reservation = InventoryReservation::query()
            ->where('reservation_id', $reservationId)
            ->where('product_id', $productId)
            ->first();

        if ($reservation && $reservation->status === 'reserved') {
            $reservation->status = 'committed';
            $reservation->save();
        }

        try {
            Redis::eval(self::CONFIRM_SCRIPT, 1, $this->reservationKey($reservationId));
        } catch (Throwable $e) {
            report($e);
        }
    }

    private function reserveInRedis(int $productId, int $quantity, string $reservationId): int
    {
        $result = $this->evalReserve($productId, $quantity, $reservationId);

        if ($result === -2) {
            $this->syncStockFromDatabase($productId);
            $result = $this->evalReserve($productId, $quantity, $reservationId);
        }

        if ($result === -3) {
            $stock = Redis::get($this->stockKey($productId));

            return $stock !== null ? (int) $stock : 0;
        }

        if ($result === -2) {
            throw new InventoryException('Tồn kho sản phẩm chưa được đồng bộ trên Redis.');
        }

        if ($result === -1) {
            throw new InsufficientStockException('Sản phẩm không đủ tồn kho.');
        }

        return $result;
    }

    private function evalReserve(int $productId, int $quantity, string $reservationId): int
    {
        return (int) Redis::eval(
            self::RESERVE_SCRIPT,
            2,
            $this->stockKey($productId),
            $this->reservationKey($reservationId),
            $quantity,
            3600
        );
    }

    private function reserveInDatabase(int $productId, int $quantity, string $reservationId): int
    {
        return DB::transaction(function () use ($productId, $quantity, $reservationId) {
            $existing = InventoryReservation::query()
                ->where('reservation_id', $reservationId)
                ->where('product_id', $productId)
                ->lockForUpdate()
                ->first();

            if ($existing && in_array($existing->status, ['reserved', 'committed'], true)) {
                $stock = Sku::query()->where('product_id', $productId)->where('is_default', true)->value('stock');

                return (int) ($stock ?? 0);
            }

            $updated = Sku::query()
                ->where('product_id', $productId)
                ->where('is_default', true)
                ->whereHas('product', fn ($query) => $query->where('is_active', true))
                ->where('stock', '>=', $quantity)
                ->decrement('stock', $quantity);

            if ($updated < 1) {
                $product = Product::query()->whereKey($productId)->first(['id', 'is_active']);
                if (! $product || ! $product->is_active) {
                    throw new InventoryException('Sản phẩm không khả dụng.');
                }

                throw new InsufficientStockException('Sản phẩm không đủ tồn kho.');
            }

            InventoryReservation::query()->updateOrCreate(
                ['reservation_id' => $reservationId, 'product_id' => $productId],
                ['quantity' => $quantity, 'status' => 'reserved', 'expires_at' => now()->addHour()]
            );

            $stock = Sku::query()->where('product_id', $productId)->where('is_default', true)->value('stock');

            return (int) ($stock ?? 0);
        }, 3);
    }

    private function recordReservation(string $reservationId, int $productId, int $quantity, string $status): void
    {
        InventoryReservation::query()->updateOrCreate(
            ['reservation_id' => $reservationId, 'product_id' => $productId],
            ['quantity' => $quantity, 'status' => $status, 'expires_at' => now()->addHour()]
        );
    }

    private function assertValidQuantity(int $quantity): void
    {
        if ($quantity <= 0) {
            throw new InvalidQuantityException('Số lượng phải lớn hơn 0.');
        }
    }
}
