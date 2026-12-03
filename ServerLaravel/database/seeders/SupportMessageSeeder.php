<?php

namespace Database\Seeders;

use App\Models\SupportMessage;
use App\Models\User;
use Illuminate\Database\Seeder;

class SupportMessageSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user || $user->id === null) {
            return;
        }

        if (SupportMessage::query()->where('user_id', $user->id)->exists()) {
            return;
        }

        SupportMessage::query()->create([
            'user_id' => $user->id,
            'from' => SupportMessage::FROM_AGENT,
            'text' => 'Hi there 👋 I am Riley from CCQ support. How can I help you today?',
        ]);
    }
}
