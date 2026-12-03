<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('login'))->name('home');
Route::get('/login', function () {
    if (Auth::check() && Auth::user()->is_admin) {
        return redirect()->route('admin.dashboard');
    }

    if (Auth::check()) {
        Auth::logout();
    }

    return view('auth.login');
})->name('login');

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::view('/', 'admin.dashboard')->name('dashboard');
    Route::view('/shop', 'admin.shop')->name('shop');
    Route::view('/orders', 'admin.orders.index')->name('orders.index');
    Route::view('/orders/{id}', 'admin.orders.show')->name('orders.show');
});
