<?php

namespace App\Support;

use App\Models\Category;
use App\Models\DeliveryZone;
use App\Models\Dish;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Reservation;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

/**
 * Restores the public demo data to its original state.
 *
 * Free hosting has no scheduler, so this runs lazily on the first demo login
 * once the data is older than config('demo.reset_after_hours').
 * Users and sessions are left alone so the visitor stays logged in.
 */
class DemoReset
{
    private const CACHE_KEY = 'demo:last_reset';

    public static function runIfDue(): bool
    {
        $last = Cache::get(self::CACHE_KEY);

        if ($last && now()->diffInHours($last, true) < config('demo.reset_after_hours')) {
            return false;
        }

        self::run();

        return true;
    }

    public static function run(): void
    {
        foreach ([Payment::class, OrderItem::class, Order::class, Reservation::class, DeliveryZone::class] as $model) {
            $model::query()->delete();
        }
        Dish::withTrashed()->forceDelete();
        Category::query()->delete();

        $uploads = public_path('uploads');
        File::ensureDirectoryExists($uploads);
        File::cleanDirectory($uploads);
        File::put($uploads.'/.gitignore', "*\n!.gitignore\n");

        (new DemoSeeder)->run();

        Cache::forever(self::CACHE_KEY, now());
    }
}
