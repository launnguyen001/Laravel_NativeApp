<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skus', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('sku')->unique();
            $table->json('specifications')->nullable();
            $table->decimal('price', 12, 2);
            $table->decimal('sale_price', 12, 2)->nullable();
            $table->unsignedInteger('stock')->default(0);
            $table->boolean('is_default')->default(false);
            $table->timestamps();
            $table->index(['product_id', 'is_default']);
        });

        Schema::create('product_images', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->string('disk')->default('public');
            $table->string('alt_text')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['product_id', 'sort_order']);
        });

        DB::table('products')->orderBy('id')->chunkById(500, function ($products): void {
            foreach ($products as $product) {
                DB::table('skus')->insert([
                    'product_id' => $product->id,
                    'sku' => $product->sku ?: 'PRODUCT-'.$product->id,
                    'specifications' => null,
                    'price' => $product->price,
                    'sale_price' => $product->sale_price,
                    'stock' => $product->stock,
                    'is_default' => true,
                    'created_at' => $product->created_at,
                    'updated_at' => $product->updated_at,
                ]);
            }
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->dropUnique(['sku']);
            $table->dropIndex(['price']);
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->dropColumn(['sku', 'price', 'sale_price', 'stock', 'image']);
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('sku')->nullable()->unique();
            $table->decimal('price', 12, 2)->default(0);
            $table->decimal('sale_price', 12, 2)->nullable();
            $table->unsignedInteger('stock')->default(0);
            $table->string('image')->nullable();
            $table->index('price');
        });

        DB::table('skus')->orderBy('id')->get()->each(function (object $sku): void {
            DB::table('products')->where('id', $sku->product_id)->update([
                'sku' => $sku->sku,
                'price' => $sku->price,
                'sale_price' => $sku->sale_price,
                'stock' => $sku->stock,
            ]);
        });

        Schema::dropIfExists('product_images');
        Schema::dropIfExists('skus');
    }
};
