<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->decimal('discount', 12, 2)->default(0)->after('subtotal');
            $table->decimal('tax', 12, 2)->default(0)->after('shipping_fee');
            $table->string('shipping_method', 20)->nullable()->after('tax');
            $table->string('payment_label', 100)->nullable()->after('shipping_method');
            $table->json('address_snapshot')->nullable()->after('payment_label');
            $table->timestamp('confirmed_at')->nullable()->after('placed_at');
            $table->timestamp('shipping_at')->nullable()->after('confirmed_at');
            $table->timestamp('delivered_at')->nullable()->after('shipping_at');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn([
                'discount',
                'tax',
                'shipping_method',
                'payment_label',
                'address_snapshot',
                'confirmed_at',
                'shipping_at',
                'delivered_at',
            ]);
        });
    }
};
