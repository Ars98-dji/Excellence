<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Reservation;
use Illuminate\Http\JsonResponse;

/** Sidebar badges, polled by the back office. */
class CountersController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'orders' => Order::where('status', Order::STATUS_RECEIVED)->count(),
            'reservations' => Reservation::whereDate('date', today())->where('status', Reservation::STATUS_CONFIRMED)->count(),
        ]);
    }
}
