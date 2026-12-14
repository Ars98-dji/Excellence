<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Reservation;
use App\Support\Expiry;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;

class OverviewController extends Controller
{
    public function __invoke(): JsonResponse
    {
        Expiry::sweep();
        $today = CarbonImmutable::today();

        $sales = Order::placed()->where('status', '!=', Order::STATUS_CANCELLED);
        $todayOrders = (clone $sales)->where('placed_at', '>=', $today)->get(['total', 'type']);
        $weekRevenue = (clone $sales)->where('placed_at', '>=', $today->subDays(6))->sum('total');
        $prevWeekRevenue = (clone $sales)->whereBetween('placed_at', [$today->subDays(13), $today->subDays(6)])->sum('total');

        $todayBookings = Reservation::whereDate('date', $today)
            ->whereIn('status', [Reservation::STATUS_CONFIRMED, Reservation::STATUS_SEATED, Reservation::STATUS_COMPLETED])
            ->get();

        // Revenue per day for the last 14 days (orders placed, not cancelled).
        $byDay = (clone $sales)->where('placed_at', '>=', $today->subDays(13))->get(['placed_at', 'total'])
            ->groupBy(fn ($o) => $o->placed_at->toDateString())->map->sum('total');
        $revenue = collect(range(13, 0))->map(fn ($d) => [
            'date' => $today->subDays($d)->toDateString(),
            'total' => (int) ($byDay[$today->subDays($d)->toDateString()] ?? 0),
        ]);

        $topDishes = OrderItem::query()
            ->whereHas('order', fn ($q) => $q->placed()->where('status', '!=', Order::STATUS_CANCELLED)->where('placed_at', '>=', $today->subDays(29)))
            ->selectRaw('name, SUM(quantity) as quantity, SUM(quantity * unit_price) as revenue')
            ->groupBy('name')->orderByDesc('quantity')->limit(5)->get();

        $upcoming = Reservation::whereDate('date', '>=', $today)->whereDate('date', '<=', $today->addDay())
            ->where('status', Reservation::STATUS_CONFIRMED)->orderBy('date')->orderBy('time')->limit(8)->get();

        return response()->json([
            'kpis' => [
                'orders_today' => $todayOrders->count(),
                'revenue_today' => (int) $todayOrders->sum('total'),
                'average_ticket' => $todayOrders->count() ? (int) round($todayOrders->avg('total')) : 0,
                'deliveries_today' => $todayOrders->where('type', Order::TYPE_DELIVERY)->count(),
                'covers_today' => (int) $todayBookings->sum('party_size'),
                'bookings_today' => $todayBookings->count(),
                'active_orders' => Order::whereIn('status', Order::ACTIVE)->count(),
                'revenue_7d' => (int) $weekRevenue,
                'revenue_prev_7d' => (int) $prevWeekRevenue,
            ],
            'revenue' => $revenue,
            'top_dishes' => $topDishes->map(fn ($d) => ['name' => $d->name, 'quantity' => (int) $d->quantity, 'revenue' => (int) $d->revenue]),
            'upcoming' => ReservationResource::collection($upcoming),
        ]);
    }
}
