<?php

namespace App\Support;

use App\Models\Order;
use App\Models\Reservation;

/**
 * Releases unpaid orders and bookings once their payment window has passed.
 * Runs lazily (back-office loads, new bookings) because free hosting has no cron.
 */
class Expiry
{
    public static function sweep(): void
    {
        $before = now()->subMinutes(config('restaurant.pending_expiry_minutes'));

        Reservation::where('status', Reservation::STATUS_PENDING_PAYMENT)->where('created_at', '<', $before)
            ->update(['status' => Reservation::STATUS_EXPIRED]);
        Order::where('status', Order::STATUS_PENDING_PAYMENT)->where('created_at', '<', $before)
            ->update(['status' => Order::STATUS_EXPIRED]);
    }
}
