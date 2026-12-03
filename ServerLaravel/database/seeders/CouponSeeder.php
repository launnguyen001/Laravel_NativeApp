<?php

namespace Database\Seeders;

use App\Models\Coupon;
use Illuminate\Database\Seeder;

class CouponSeeder extends Seeder
{
    public function run(): void
    {
        $coupons = [
            ['code' => 'WELCOME10', 'type' => Coupon::TYPE_PERCENT, 'value' => 10, 'min_spend' => 0, 'label' => 'Giảm 10% cho đơn hàng đầu tiên', 'active' => true, 'used_count' => 128, 'usage_limit' => null, 'expires_at' => null],
            ['code' => 'SAVE20', 'type' => Coupon::TYPE_FIXED, 'value' => 500000, 'min_spend' => 2500000, 'label' => 'Giảm 500.000 ₫ cho đơn từ 2.500.000 ₫', 'active' => true, 'used_count' => 43, 'usage_limit' => null, 'expires_at' => null],
            ['code' => 'FREESHIP', 'type' => Coupon::TYPE_SHIPPING, 'value' => 0, 'min_spend' => 0, 'label' => 'Miễn phí vận chuyển nhanh', 'active' => true, 'used_count' => 87, 'usage_limit' => null, 'expires_at' => null],
            ['code' => 'VIP25', 'type' => Coupon::TYPE_PERCENT, 'value' => 25, 'min_spend' => 6000000, 'label' => 'Giảm 25% dành cho thành viên VIP', 'active' => false, 'used_count' => 12, 'usage_limit' => null, 'expires_at' => null],
            ['code' => 'FLASH15', 'type' => Coupon::TYPE_PERCENT, 'value' => 15, 'min_spend' => 1500000, 'label' => 'Flash sale — Giảm 15%', 'active' => true, 'used_count' => 210, 'usage_limit' => 500, 'expires_at' => now()->addDays(2)],
        ];

        foreach ($coupons as $coupon) {
            Coupon::query()->updateOrCreate(['code' => $coupon['code']], $coupon);
        }
    }
}
