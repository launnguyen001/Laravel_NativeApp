<?php

namespace App\Http\Resources;

use App\Models\Sku;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Services\SkuOptionService;

/**
 * @mixin Sku
 */
class SkuResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $specifications = $this->specifications ?? [];
        $color = $specifications['mau_sac'] ?? $specifications['color'] ?? $specifications['Color'] ?? $specifications['Màu sắc'] ?? null;
        $storage = $specifications['bo_nho'] ?? $specifications['storage'] ?? $specifications['Storage'] ?? null;

        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'sku' => $this->sku,
            'specifications' => $specifications,
            'price' => $this->price,
            'sale_price' => $this->sale_price,
            'stock' => $this->stock,
            'is_default' => $this->is_default,
            'color' => $color,
            'storage' => $storage,
            'options' => app(SkuOptionService::class)->activeForSku($this->resource)->map(fn ($option): array => [
                'id' => (string) $option->getKey(),
                'sku_id' => (int) $option->sku_id,
                'group_key' => $option->group_key,
                'group_label' => $option->group_label,
                'value' => $option->value,
                'extend_price' => (int) $option->extend_price,
                'is_required' => (bool) $option->is_required,
                'sort_order' => (int) $option->sort_order,
            ])->values(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
