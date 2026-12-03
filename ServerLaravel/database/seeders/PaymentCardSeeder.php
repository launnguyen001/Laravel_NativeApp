<?php

namespace Database\Seeders;

use App\Models\PaymentCard;
use App\Models\User;
use Illuminate\Database\Seeder;

class PaymentCardSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $cards = [
            ['brand' => 'Visa', 'last4' => '4242', 'holder' => strtoupper($user->name), 'expiry' => '09/28', 'color' => '#1D4ED8', 'is_default' => true],
            ['brand' => 'Mastercard', 'last4' => '8821', 'holder' => strtoupper($user->name), 'expiry' => '03/27', 'color' => '#0F172A', 'is_default' => false],
        ];

        foreach ($cards as $card) {
            PaymentCard::query()->updateOrCreate(
                ['user_id' => $user->id, 'last4' => $card['last4']],
                [...$card, 'user_id' => $user->id],
            );
        }
    }
}
