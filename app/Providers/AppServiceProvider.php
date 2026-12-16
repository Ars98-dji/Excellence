<?php

namespace App\Providers;

use App\Models\Order;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Stable names in the payments table instead of PHP class names.
        Relation::enforceMorphMap(['order' => Order::class, 'reservation' => Reservation::class]);

        Gate::define('manage-restaurant', fn (User $user) => $user->isAdmin());

        RateLimiter::for('forms', fn (Request $request) => Limit::perMinute(8)->by($request->ip()));
        RateLimiter::for('chat', fn (Request $request) => [
            Limit::perMinute(6)->by($request->ip()),
            Limit::perDay(40)->by($request->ip()),
        ]);
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
    }
}
