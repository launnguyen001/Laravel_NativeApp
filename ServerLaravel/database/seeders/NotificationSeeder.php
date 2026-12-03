<?php

namespace Database\Seeders;

use App\Models\Notification;
use App\Models\User;
use Illuminate\Database\Seeder;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $test = User::query()->where('email', 'test@example.com')->first();
        $admin = User::query()->where('email', 'admin@example.com')->first();

        $notifications = [
            ['user' => $test, 'type' => 'order', 'title' => 'Your order is on the way', 'body' => 'Order ORD-1001 has been handed to the courier and arrives in 2 days.', 'href' => '/orders/1', 'read_at' => null, 'days' => 1],
            ['user' => $test, 'type' => 'promo', 'title' => 'Flash sale: up to 40% off audio', 'body' => 'Only for the next 6 hours. PulseBuds Pro and more.', 'href' => '/category/audio', 'read_at' => null, 'days' => 0.2],
            ['user' => $test, 'type' => 'price', 'title' => 'Price drop on your wishlist', 'body' => 'Pixel 9 Pro just dropped in price.', 'href' => '/product/19', 'read_at' => null, 'days' => 0.4],
            ['user' => $test, 'type' => 'system', 'title' => 'New sign-in detected', 'body' => 'iPhone 15 · San Francisco, CA. If this was not you, secure your account.', 'href' => '/settings', 'read_at' => now(), 'days' => 2],
            ['user' => $test, 'type' => 'promo', 'title' => 'Welcome to your 10% coupon', 'body' => 'Use WELCOME10 at checkout on your next order.', 'href' => '/checkout', 'read_at' => now(), 'days' => 6],
            ['user' => $admin, 'type' => 'system', 'title' => 'Low stock alert', 'body' => 'Orbit Ring Tracker is running low on stock.', 'href' => '/(admin)/products', 'read_at' => null, 'days' => 0.1],
            ['user' => $admin, 'type' => 'order', 'title' => 'New order received', 'body' => 'A new order was placed by a customer.', 'href' => '/(admin)/orders', 'read_at' => null, 'days' => 0.05],
        ];

        foreach ($notifications as $notification) {
            if (! $notification['user']) {
                continue;
            }

            $at = now()->subDays($notification['days']);

            $model = Notification::query()->updateOrCreate(
                ['user_id' => $notification['user']->id, 'title' => $notification['title']],
                [
                    'type' => $notification['type'],
                    'body' => $notification['body'],
                    'href' => $notification['href'],
                    'read_at' => $notification['read_at'],
                ],
            );

            $model->forceFill(['created_at' => $at, 'updated_at' => $at])->saveQuietly();
        }
    }
}
