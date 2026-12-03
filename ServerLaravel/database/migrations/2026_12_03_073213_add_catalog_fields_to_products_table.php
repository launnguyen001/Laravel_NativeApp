<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('tag', 50)->nullable()->after('description');
            $table->boolean('featured')->default(false)->after('tag');
            $table->json('highlights')->nullable()->after('featured');
            $table->json('colors')->nullable()->after('highlights');
            $table->json('sizes')->nullable()->after('colors');
            $table->unsignedInteger('sold')->default(0)->after('sizes');
            $table->string('icon', 50)->nullable()->after('sold');
            $table->string('color', 20)->nullable()->after('icon');

            $table->index(['featured', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['featured', 'is_active']);
            $table->dropColumn(['tag', 'featured', 'highlights', 'colors', 'sizes', 'sold', 'icon', 'color']);
        });
    }
};
