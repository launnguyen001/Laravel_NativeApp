<?php

namespace App\Models;

use Database\Factories\CouponFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'code',
    'type',
    'value',
    'min_spend',
    'label',
    'active',
    'used_count',
    'usage_limit',
    'expires_at',
])]
class Coupon extends Model
{
    /** @use HasFactory<CouponFactory> */
    use HasFactory;

    public const TYPE_PERCENT = 'percent';

    public const TYPE_FIXED = 'fixed';

    public const TYPE_SHIPPING = 'shipping';

    public function isExpired(): bool
    {
        return $this->expires_at !== null && $this->expires_at->isPast();
    }

    public function isExhausted(): bool
    {
        return $this->usage_limit !== null && $this->used_count >= $this->usage_limit;
    }

    public function isUsable(): bool
    {
        return $this->active && ! $this->isExpired() && ! $this->isExhausted();
    }

    public function discountFor(float $subtotal): float
    {
        $discount = match ($this->type) {
            self::TYPE_PERCENT => $subtotal * ((float) $this->value) / 100,
            self::TYPE_FIXED => (float) $this->value,
            default => 0.0,
        };

        return round(min($discount, $subtotal));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'value' => 'decimal:2',
            'min_spend' => 'decimal:2',
            'active' => 'boolean',
            'used_count' => 'integer',
            'usage_limit' => 'integer',
            'expires_at' => 'datetime',
        ];
    }
}
