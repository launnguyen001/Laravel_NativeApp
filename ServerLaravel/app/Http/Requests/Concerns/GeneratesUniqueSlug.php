<?php

namespace App\Http\Requests\Concerns;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

trait GeneratesUniqueSlug
{
    /**
     * Fill a missing slug from the request name, keeping it unique for the table.
     */
    protected function generateUniqueSlug(string $table, ?int $ignoreId = null): void
    {
        if ($this->filled('slug') || ! $this->filled('name')) {
            return;
        }

        $base = Str::slug((string) $this->input('name')) ?: Str::lower(Str::random(8));
        $slug = $base;
        $suffix = 2;

        while ($this->slugExists($table, $slug, $ignoreId)) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        $this->merge(['slug' => $slug]);
    }

    private function slugExists(string $table, string $slug, ?int $ignoreId): bool
    {
        return DB::table($table)
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn ($query) => $query->where('id', '!=', $ignoreId))
            ->exists();
    }
}
