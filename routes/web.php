<?php

use App\Http\Controllers\InstallController;
use App\Http\Controllers\PaymentReturnController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

// Customers come back here from FedaPay / PayPal; the status is checked server-side.
Route::get('payments/{payment}/return', [PaymentReturnController::class, 'return'])->whereNumber('payment');
Route::get('payments/{payment}/cancel', [PaymentReturnController::class, 'cancel'])->whereNumber('payment');

// One-time setup on hosts without a terminal (see DEPLOYMENT.md).
Route::get('install', InstallController::class)->middleware('throttle:5,1');

Route::get('sitemap.xml', SitemapController::class);
Route::get('robots.txt', fn () => response(
    "User-agent: *\nDisallow: /dashboard\nDisallow: /api/\nDisallow: /login\nDisallow: /forgot-password\nDisallow: /reset-password\nDisallow: /install\n\nSitemap: ".url('sitemap.xml')."\n",
    200,
    ['Content-Type' => 'text/plain; charset=UTF-8'],
));

// Everything else is rendered by the React app.
Route::get('login', SpaController::class)->name('login');
Route::get('{any?}', SpaController::class)->where('any', '^(?!api|up|uploads|build).*$');
