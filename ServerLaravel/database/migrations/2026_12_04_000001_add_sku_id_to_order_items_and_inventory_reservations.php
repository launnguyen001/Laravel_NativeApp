<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_items', function (Blueprint $table): void {
            $table->foreignId('sku_id')->nullable()->after('product_id')->constrained('skus')->nullOnDelete();
        });

        Schema::table('inventory_reservations', function (Blueprint $table): void {
            $table->dropUnique('inventory_reservations_reservation_id_product_id_unique');
            $table->foreignId('sku_id')->nullable()->after('product_id')->constrained('skus')->nullOnDelete();
            $table->unique(['reservation_id', 'sku_id']);
        });
    }

    public function down(): void
    {
        Schema::table('inventory_reservations', function (Blueprint $table): void {
            $table->dropUnique(['reservation_id', 'sku_id']);
            $table->dropConstrainedForeignId('sku_id');
            $table->unique(['reservation_id', 'product_id']);
        });

        Schema::table('order_items', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('sku_id');
        });
    }
};
