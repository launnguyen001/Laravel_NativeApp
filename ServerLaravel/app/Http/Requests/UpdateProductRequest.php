<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\NormalizesVndPrices;
use App\Models\Product;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateProductRequest extends FormRequest
{
    use NormalizesVndPrices;

    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->normalizeVndPrices($this);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Product $product */
        $product = $this->route('product');

        return [
            'brand_id' => ['sometimes', 'nullable', 'integer', Rule::exists('brands', 'id')],
            'brand' => ['sometimes', 'nullable', 'string', 'max:255'],
            'category_id' => ['sometimes', 'nullable', 'integer', Rule::exists('categories', 'id')],
            'category' => ['sometimes', 'nullable', 'string', 'max:255'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                'alpha_dash',
                Rule::unique('products', 'slug')->ignore($product),
            ],
            'sku' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('skus', 'sku')->ignore($product->defaultSku?->id)],
            'specifications' => ['sometimes', 'nullable', 'array'],
            'specifications.*' => ['string', 'max:1000'],
            'description' => ['nullable', 'string'],
            'tag' => ['nullable', 'string', 'max:50'],
            'featured' => ['sometimes', 'boolean'],
            'highlights' => ['nullable', 'array'],
            'highlights.*' => ['string', 'max:255'],
            'sold' => ['sometimes', 'integer', 'min:0'],
            'price' => ['sometimes', 'required', 'integer', 'min:0'],
            'sale_price' => ['nullable', 'integer', 'min:0', 'lte:price'],
            'stock' => ['sometimes', 'integer', 'min:0'],
            'images' => ['sometimes', 'array', 'max:10'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'remove_image_ids' => ['sometimes', 'array', 'max:10'],
            'remove_image_ids.*' => ['integer', 'distinct'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    /** @return array<int, callable(Validator): void> */
    public function after(): array
    {
        return [function (Validator $validator): void {
            /** @var Product $product */
            $product = $this->route('product');
            $existingCount = $product->images()->count();
            $removeIds = collect($this->input('remove_image_ids', []))->filter(fn ($id) => is_numeric($id));
            $removeCount = $product->images()->whereIn('id', $removeIds)->count();
            $newCount = count($this->file('images', []));

            if ($existingCount - $removeCount + $newCount > 10) {
                $validator->errors()->add('images', 'A product can have no more than 10 images.');
            }
        }];
    }
}
