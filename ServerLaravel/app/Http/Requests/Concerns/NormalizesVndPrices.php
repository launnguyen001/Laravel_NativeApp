<?php

namespace App\Http\Requests\Concerns;

use Illuminate\Http\Request;

trait NormalizesVndPrices
{
    protected function normalizeVndPrices(Request $request): void
    {
        $normalized = [];

        foreach (['price', 'sale_price'] as $field) {
            $value = $request->input($field);
            if ($value === null || $value === '' || ! is_numeric($value)) {
                continue;
            }

            $amount = (float) $value;
            if ($amount === (float) (int) $amount) {
                $normalized[$field] = (int) $amount;
            }
        }

        if ($normalized !== []) {
            $request->merge($normalized);
        }
    }
}
