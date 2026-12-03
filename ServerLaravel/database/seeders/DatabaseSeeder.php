<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $users = [
            ['name' => 'Ava Collins', 'email' => 'admin@example.com', 'phone' => '+1 415 555 0101', 'avatar_color' => '#7C3AED', 'is_admin' => true],
            ['name' => 'Noah Bennett', 'email' => 'test@example.com', 'phone' => '+1 415 555 0184', 'avatar_color' => '#2563EB', 'is_admin' => false],
            ['name' => 'Mia Tran', 'email' => 'mia@example.com', 'phone' => '+1 408 555 0117', 'avatar_color' => '#EC4899', 'is_admin' => false],
            ['name' => 'Liam Patel', 'email' => 'liam@example.com', 'phone' => '+1 650 555 0163', 'avatar_color' => '#10B981', 'is_admin' => false],
            ['name' => 'Sofia Rossi', 'email' => 'sofia@example.com', 'phone' => '+39 340 555 0192', 'avatar_color' => '#F59E0B', 'is_admin' => false],
            ['name' => 'Jonas Weber', 'email' => 'jonas@example.com', 'phone' => '+49 151 555 0144', 'avatar_color' => '#0EA5E9', 'is_admin' => false],
            ['name' => 'Hana Mori', 'email' => 'hana@example.com', 'phone' => '+81 90 5555 0121', 'avatar_color' => '#14B8A6', 'is_admin' => false],
        ];

        foreach ($users as $user) {
            User::query()->updateOrCreate(
                ['email' => $user['email']],
                [...$user, 'password' => 'password'],
            );
        }

        $this->call([
            BrandSeeder::class,
            CategorySeeder::class,
            ProductSeeder::class,
            ExpandedCatalogSeeder::class,
            SkuOptionSeeder::class,
            SkuSpecificationsSeeder::class,
            ReviewSeeder::class,
            CouponSeeder::class,
            AddressSeeder::class,
            PaymentCardSeeder::class,
            NotificationSeeder::class,
            WishlistItemSeeder::class,
            SupportMessageSeeder::class,
            OrderSeeder::class,
        ]);
    }
}
