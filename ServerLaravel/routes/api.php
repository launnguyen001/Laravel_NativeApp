<?php

use App\Http\Controllers\Api\AddressController;
use App\Http\Controllers\Api\Admin\CouponController as AdminCouponController;
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderApiController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController as ClientOrderApiController;
use App\Http\Controllers\Api\PaymentCardController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\SkuController;
use App\Http\Controllers\Api\StorefrontController;
use App\Http\Controllers\Api\SupportController;
use App\Http\Controllers\Api\WishlistController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->prefix('v1')->name('api.v1.')->group(function () {
    Route::get('health', fn () => response()->json(['status' => 'ok']))->name('health');
    Route::get('csrf-token', fn () => response()->json(['token' => csrf_token()]))->name('csrf-token');
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('guest')->name('auth.login');
    Route::post('auth/register', [AuthController::class, 'register'])->middleware('guest')->name('auth.register');
    Route::post('auth/logout', [AuthController::class, 'logout'])->middleware('auth')->name('auth.logout');
    Route::get('auth/me', [AuthController::class, 'me'])->name('auth.me');

    Route::get('storefront/home', [StorefrontController::class, 'home'])->name('storefront.home');
    Route::get('storefront/categories/{category:slug}/products', [StorefrontController::class, 'categoryProducts'])->name('storefront.categories.products');
    Route::get('storefront/products/{product:slug}', [StorefrontController::class, 'showProduct'])->name('storefront.products.show');
    Route::get('storefront/products/id/{product}', [StorefrontController::class, 'showProductById'])->name('storefront.products.show-by-id');

    Route::get('products/{product}/reviews', [ReviewController::class, 'index'])->name('products.reviews.index');

    Route::get('coupons', [CouponController::class, 'index'])->name('coupons.index');
    Route::post('coupons/validate', [CouponController::class, 'validateCode'])->name('coupons.validate');

    Route::get('support', [SupportController::class, 'index'])->name('support.index');
    Route::post('support', [SupportController::class, 'store'])->name('support.store');

    Route::get('cart', [CartController::class, 'index'])->name('cart.index');
    Route::post('cart', [CartController::class, 'store'])->name('cart.store');
    Route::patch('cart/{product}', [CartController::class, 'update'])->name('cart.update');
    Route::delete('cart/{product}', [CartController::class, 'destroy'])->name('cart.destroy');

    Route::middleware('auth')->group(function () {
        Route::get('profile', [ProfileController::class, 'show'])->name('profile.show');
        Route::patch('profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::put('profile/password', [ProfileController::class, 'updatePassword'])->name('profile.password');

        Route::apiResource('addresses', AddressController::class)->except(['show']);
        Route::patch('addresses/{address}/default', [AddressController::class, 'setDefault'])->name('addresses.default');

        Route::apiResource('payment-cards', PaymentCardController::class)->except(['show', 'update']);
        Route::patch('payment-cards/{paymentCard}/default', [PaymentCardController::class, 'setDefault'])->name('payment-cards.default');

        Route::get('wishlist', [WishlistController::class, 'index'])->name('wishlist.index');
        Route::post('wishlist', [WishlistController::class, 'store'])->name('wishlist.store');
        Route::delete('wishlist/{product}', [WishlistController::class, 'destroy'])->name('wishlist.destroy');

        Route::post('products/{product}/reviews', [ReviewController::class, 'store'])->name('products.reviews.store');
        Route::delete('reviews/{review}', [ReviewController::class, 'destroy'])->name('reviews.destroy');

        Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
        Route::patch('notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
        Route::patch('notifications/{notification}/read', [NotificationController::class, 'markRead'])->name('notifications.read');

        Route::post('checkout', [CheckoutController::class, 'store'])->name('checkout.store');

        Route::get('orders', [ClientOrderApiController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [ClientOrderApiController::class, 'show'])->name('orders.show');
        Route::patch('orders/{order}/cancel', [ClientOrderApiController::class, 'cancel'])->name('orders.cancel');
    });

    Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
        Route::get('dashboard', AdminDashboardController::class)->name('dashboard');

        Route::get('brands/trash', [BrandController::class, 'trash'])->name('brands.trash');
        Route::patch('brands/{brand}/restore', [BrandController::class, 'restore'])->withTrashed()->name('brands.restore');
        Route::delete('brands/{brand}/force', [BrandController::class, 'forceDelete'])->withTrashed()->name('brands.force-delete');

        Route::get('categories/trash', [CategoryController::class, 'trash'])->name('categories.trash');
        Route::patch('categories/{category}/restore', [CategoryController::class, 'restore'])->withTrashed()->name('categories.restore');
        Route::delete('categories/{category}/force', [CategoryController::class, 'forceDelete'])->withTrashed()->name('categories.force-delete');

        Route::get('products/trash', [ProductController::class, 'trash'])->name('products.trash');
        Route::patch('products/{product}/restore', [ProductController::class, 'restore'])->withTrashed()->name('products.restore');
        Route::delete('products/{product}/force', [ProductController::class, 'forceDelete'])->withTrashed()->name('products.force-delete');
        Route::delete('products/{product}/images/{image}', [ProductController::class, 'destroyImage'])->name('products.images.destroy');

        Route::apiResource('brands', BrandController::class);
        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('products', ProductController::class);
        Route::apiResource('products.skus', SkuController::class);

        Route::get('orders', [AdminOrderApiController::class, 'index'])->name('orders.index');
        Route::get('orders/{order}', [AdminOrderApiController::class, 'show'])->name('orders.show');
        Route::patch('orders/{order}/status', [AdminOrderApiController::class, 'updateStatus'])->name('orders.status');

        Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
        Route::patch('users/{user}/role', [AdminUserController::class, 'updateRole'])->name('users.role');

        Route::patch('coupons/{coupon}/toggle', [AdminCouponController::class, 'toggle'])->name('coupons.toggle');
        Route::apiResource('coupons', AdminCouponController::class)->except(['show']);
    });
});
