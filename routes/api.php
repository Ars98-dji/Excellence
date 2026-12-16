<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\RestaurantController;
use App\Http\Controllers\PaymentReturnController;
use Illuminate\Support\Facades\Route;

// Public
Route::get('restaurant', [RestaurantController::class, 'info']);
Route::get('menu', [RestaurantController::class, 'menu']);
Route::get('order-options', [RestaurantController::class, 'orderOptions']);
Route::get('availability', [RestaurantController::class, 'availability']);
Route::post('chat', ChatController::class)->middleware('throttle:chat');

Route::get('reservations/{reservation}', [ReservationController::class, 'show']);
Route::get('orders/{order}', [OrderController::class, 'show']);

Route::middleware('throttle:forms')->group(function () {
    Route::post('reservations', [ReservationController::class, 'store']);
    Route::post('reservations/{reservation}/pay', [ReservationController::class, 'pay']);
    Route::post('orders', [OrderController::class, 'store']);
    Route::post('orders/{order}/pay', [OrderController::class, 'pay']);
});

// Simulated checkout, only for payments created without provider keys.
Route::get('payments/{payment}/demo', [PaymentReturnController::class, 'demo']);
Route::post('payments/{payment}/demo', [PaymentReturnController::class, 'demoComplete'])->middleware('throttle:forms');

// Authentication (session cookie, same domain)
Route::get('session', [AuthController::class, 'session']);
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::post('logout', [AuthController::class, 'logout'])->middleware('auth');
Route::post('forgot-password', [PasswordResetController::class, 'forgot'])->middleware('throttle:password');
Route::post('reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:password');

// Back office
Route::middleware('auth')->prefix('admin')->group(function () {
    Route::get('overview', Admin\OverviewController::class);
    Route::get('counters', Admin\CountersController::class);

    Route::get('orders', [Admin\OrderController::class, 'index']);
    Route::post('orders/{id}/advance', [Admin\OrderController::class, 'advance']);
    Route::post('orders/{id}/cancel', [Admin\OrderController::class, 'cancel']);

    Route::get('reservations', [Admin\ReservationController::class, 'index']);
    Route::patch('reservations/{id}', [Admin\ReservationController::class, 'update']);

    Route::get('menu', [Admin\MenuController::class, 'index']);
    Route::patch('dishes/{id}/availability', [Admin\MenuController::class, 'availability']);

    // Menu and delivery settings: managers only.
    Route::middleware('can:manage-restaurant')->group(function () {
        Route::post('dishes', [Admin\MenuController::class, 'store']);
        Route::put('dishes/{id}', [Admin\MenuController::class, 'update']);
        Route::delete('dishes/{id}', [Admin\MenuController::class, 'destroy']);
        Route::post('dishes/{id}/image', [Admin\MenuController::class, 'image']);

        Route::apiResource('zones', Admin\ZoneController::class)->except('show')->parameters(['zones' => 'id']);
    });
    Route::get('zones', [Admin\ZoneController::class, 'index']);
});
