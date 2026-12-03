<?php

namespace App\Http\Resources;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $price = $this->defaultSku?->price;
        $salePrice = $this->defaultSku?->sale_price;
        $specifications = $this->defaultSku?->specifications ?? [];

        return [
            'id' => $this->id,
            'brand_id' => $this->brand_id,
            'category_id' => $this->category_id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->defaultSku?->sku,
            'description' => $this->description,
            'price' => $price,
            'sale_price' => $salePrice,
            'original_price' => $salePrice ? $price : null,
            'stock' => $this->defaultSku?->stock,
            'specifications' => $specifications,
            'specs' => collect($specifications)
                ->map(fn ($value, $label): array => ['label' => (string) $label, 'value' => (string) $value])
                ->values()
                ->all(),
            'variants' => SkuResource::collection($this->whenLoaded('skus')),
            'tag' => $this->tag,
            'featured' => (bool) $this->featured,
            'highlights' => $this->highlights ?? [],
            'sold' => (int) $this->sold,
            'rating' => $this->relationLoaded('reviews') || isset($this->reviews_avg_rating)
                ? round((float) ($this->reviews_avg_rating ?? 0), 1)
                : null,
            'reviews_count' => $this->whenCounted('reviews'),
            'image' => $this->images->first()?->url,
            'images' => $this->images->map(fn ($image): array => [
                'id' => $image->id,
                'url' => $image->url,
                'alt_text' => $image->alt_text,
                'sort_order' => $image->sort_order,
            ])->values(),
            'is_active' => $this->is_active,
            'brand' => BrandResource::make($this->whenLoaded('brand')),
            'category' => CategoryResource::make($this->whenLoaded('category')),
            'deleted_at' => $this->deleted_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
