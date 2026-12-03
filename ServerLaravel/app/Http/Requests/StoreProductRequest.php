<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\GeneratesUniqueSlug;
use App\Http\Requests\Concerns\NormalizesVndPrices;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    use GeneratesUniqueSlug;
    use NormalizesVndPrices;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeVndPrices($this);
        $this->generateUniqueSlug('products');
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'brand_id' => ['required_without:brand', 'nullable', 'integer', Rule::exists('brands', 'id')],
            'brand' => ['required_without:brand_id', 'nullable', 'string', 'max:255'],
            'category_id' => ['required_without:category', 'nullable', 'integer', Rule::exists('categories', 'id')],
            'category' => ['required_without:category_id', 'nullable', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('products', 'slug')],
            'sku' => ['required', 'string', 'max:100', Rule::unique('skus', 'sku')],
            'specifications' => ['nullable', 'array'],
            'specifications.*' => ['string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'tag' => ['nullable', 'string', 'max:50'],
            'featured' => ['sometimes', 'boolean'],
            'highlights' => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:255'],
            'sold' => ['sometimes', 'integer', 'min:0'],
            'price' => ['required', 'integer', 'min:0'],
            'sale_price' => ['nullable', 'integer', 'min:0', 'lte:price'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'images' => ['sometimes', 'array', 'max:10'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
