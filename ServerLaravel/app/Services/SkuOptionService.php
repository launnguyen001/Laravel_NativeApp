<?php

namespace App\Services;

use App\Models\Sku;
use App\Models\SkuOption;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SkuOptionService
{
    /** @return Collection<int, SkuOption> */
    public function activeForSku(Sku $sku): Collection
    {
        return SkuOption::query()
            ->where('sku_id', (int) $sku->id)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();
    }

    /** @return array<int, string> */
    public function defaultRequiredOptionIds(Sku $sku): array
    {
        return $this->activeForSku($sku)
            ->where('is_required', true)
            ->groupBy('group_key')
            ->map(fn (Collection $options): string => (string) $options->first()->getKey())
            ->values()
            ->all();
    }

    /** @param array<int, array{group_label:string,value:string,extend_price?:int,is_required?:bool}> $options */
    public function syncForSku(Sku $sku, array $options): void
    {
        $this->forgetForSku($sku);

        foreach (array_values($options) as $sortOrder => $option) {
            $groupLabel = trim($option['group_label']);
            SkuOption::query()->create([
                'sku_id' => (int) $sku->id,
                'group_key' => Str::slug($groupLabel) ?: Str::lower(Str::random(8)),
                'group_label' => $groupLabel,
                'value' => trim($option['value']),
                'extend_price' => max(0, (int) ($option['extend_price'] ?? 0)),
                'is_required' => (bool) ($option['is_required'] ?? true),
                'is_active' => true,
                'sort_order' => $sortOrder,
            ]);
        }
    }

    public function forgetForSku(Sku $sku): void
    {
        SkuOption::query()->where('sku_id', (int) $sku->id)->delete();
    }

    /**
     * @param array<int, string> $optionIds
     * @return array{ids:array<int,string>,options:array<int,array<string,mixed>>,extend_price:int}
     */
    public function resolveSelection(Sku $sku, array $optionIds): array
    {
        $ids = array_values(array_unique(array_filter(array_map('strval', $optionIds))));
        $available = $this->activeForSku($sku);
        $byId = $available->keyBy(fn (SkuOption $option): string => (string) $option->getKey());
        $selected = collect($ids)->map(fn (string $id) => $byId->get($id));

        if ($selected->contains(null)) {
            throw ValidationException::withMessages([
                'sku_option_ids' => 'Một hoặc nhiều lựa chọn không còn khả dụng cho SKU này.',
            ]);
        }

        $groupCounts = $selected->countBy('group_key');
        if ($groupCounts->contains(fn (int $count): bool => $count > 1)) {
            throw ValidationException::withMessages([
                'sku_option_ids' => 'Mỗi nhóm chỉ được chọn một lựa chọn.',
            ]);
        }

        $requiredGroups = $available
            ->where('is_required', true)
            ->pluck('group_key')
            ->unique();
        $selectedGroups = $selected->pluck('group_key')->unique();
        if ($requiredGroups->diff($selectedGroups)->isNotEmpty()) {
            throw ValidationException::withMessages([
                'sku_option_ids' => 'Vui lòng chọn đầy đủ các tùy chọn bắt buộc.',
            ]);
        }

        $snapshots = $selected->map(fn (SkuOption $option): array => [
            'id' => (string) $option->getKey(),
            'group_key' => $option->group_key,
            'group_label' => $option->group_label,
            'value' => $option->value,
            'extend_price' => (int) $option->extend_price,
        ])->values()->all();

        return [
            'ids' => array_column($snapshots, 'id'),
            'options' => $snapshots,
            'extend_price' => (int) collect($snapshots)->sum('extend_price'),
        ];
    }
}
