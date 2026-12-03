<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use MongoDB\Laravel\Eloquent\Model;

#[Fillable(['sku_id', 'group_key', 'group_label', 'value', 'extend_price', 'is_required', 'is_active', 'sort_order'])]
class SkuOption extends Model
{
    protected $connection = 'mongodb';

    protected $collection = 'sku_options';

    protected $attributes = [
        'extend_price' => 0,
        'is_required' => true,
        'is_active' => true,
        'sort_order' => 0,
    ];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'sku_id' => 'integer',
            'extend_price' => 'integer',
            'is_required' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}
