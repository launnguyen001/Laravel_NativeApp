<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\User;
use Illuminate\Database\Seeder;

class AddressSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $addresses = [
            ['label' => 'Home', 'name' => $user->name, 'phone' => $user->phone, 'line1' => '1280 Market Street', 'line2' => 'Apt 4B', 'city' => 'San Francisco', 'state' => 'CA', 'zip' => '94102', 'is_default' => true],
            ['label' => 'Office', 'name' => $user->name, 'phone' => $user->phone, 'line1' => '500 Howard Street', 'line2' => 'Floor 6', 'city' => 'San Francisco', 'state' => 'CA', 'zip' => '94105', 'is_default' => false],
        ];

        foreach ($addresses as $address) {
            Address::query()->updateOrCreate(
                ['user_id' => $user->id, 'line1' => $address['line1']],
                [...$address, 'user_id' => $user->id],
            );
        }
    }
}
