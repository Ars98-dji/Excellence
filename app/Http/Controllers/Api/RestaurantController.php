<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\DishResource;
use App\Models\Category;
use App\Models\DeliveryZone;
use App\Payments\PaymentService;
use App\Support\Availability;
use App\Support\Schedule;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RestaurantController extends Controller
{
    /** Practical info the front end needs on every page. */
    public function info(): JsonResponse
    {
        return response()->json([
            'name' => config('restaurant.name'),
            'phone' => config('restaurant.phone'),
            'address' => config('restaurant.address'),
            'hours' => collect(config('restaurant.services'))->map(fn ($windows, $day) => ['day' => $day, 'services' => $windows])->values(),
            'open_now' => Schedule::isOpenNow(),
            'deposit_per_guest' => config('restaurant.deposit_per_guest'),
            'max_party_online' => config('restaurant.max_party_online'),
            'booking_days_ahead' => config('restaurant.booking_days_ahead'),
            'xof_per_eur' => config('restaurant.xof_per_eur'),
            'demo_payments' => [
                'mobile_money' => PaymentService::isDemo('mobile_money'),
                'paypal' => PaymentService::isDemo('paypal'),
            ],
        ]);
    }

    public function menu(): JsonResponse
    {
        $categories = Category::with(['dishes'])->orderBy('position')->get();

        return response()->json(['data' => $categories->map(fn (Category $c) => [
            'id' => $c->id,
            'slug' => $c->slug,
            'name' => $c->translate('name'),
            'dishes' => DishResource::collection($c->dishes),
        ])]);
    }

    public function orderOptions(): JsonResponse
    {
        return response()->json([
            'open_now' => Schedule::isOpenNow(),
            'slots' => Schedule::orderSlots(),
            'zones' => DeliveryZone::where('is_active', true)->orderBy('position')->get(['id', 'name', 'fee', 'min_order', 'eta_minutes']),
        ]);
    }

    public function availability(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today', 'before_or_equal:'.now()->addDays(config('restaurant.booking_days_ahead'))->toDateString()],
            'party_size' => ['required', 'integer', 'between:1,'.config('restaurant.max_party_online')],
        ]);
        $date = CarbonImmutable::parse($data['date']);

        return response()->json([
            'date' => $date->toDateString(),
            'open' => Schedule::isOpenOn($date),
            'slots' => Availability::forDate($date, (int) $data['party_size']),
        ]);
    }
}
