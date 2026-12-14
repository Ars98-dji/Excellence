<?php

namespace App\Support;

use App\Models\Reservation;
use Carbon\CarbonImmutable;

/**
 * Seats left per time slot. A table is held for table_duration_minutes, so a
 * booking at 19:30 also takes seats from the 19:00 and 20:00 slots.
 */
class Availability
{
    /** @return list<array{time: string, available: bool, seats_left: int}> */
    public static function forDate(CarbonImmutable $date, int $partySize): array
    {
        $bookings = Reservation::query()
            ->whereDate('date', $date->toDateString())
            ->holdingSeats()
            ->get(['time', 'party_size']);

        $duration = config('restaurant.table_duration_minutes');
        $capacity = config('restaurant.seats');
        $cutoff = CarbonImmutable::now()->addHour();

        return array_map(function (string $time) use ($date, $bookings, $duration, $capacity, $partySize, $cutoff) {
            $slot = $date->setTimeFromTimeString($time);
            $taken = self::peakOccupancy($date, $bookings, $slot, $duration);
            $left = max(0, $capacity - $taken);

            return [
                'time' => $time,
                'available' => $slot >= $cutoff && $left >= $partySize,
                'seats_left' => $left,
            ];
        }, Schedule::slots($date));
    }

    /**
     * Highest number of seats in use at any moment while this table would be held.
     * Occupancy only rises when a booking starts, so checking the slot start and
     * every booking start inside the window is enough.
     */
    private static function peakOccupancy(CarbonImmutable $date, $bookings, CarbonImmutable $start, int $duration): int
    {
        $end = $start->addMinutes($duration);
        $intervals = $bookings->map(function ($b) use ($date, $duration) {
            $from = $date->setTimeFromTimeString($b->time);

            return [$from, $from->addMinutes($duration), $b->party_size];
        });

        $instants = $intervals->pluck(0)->filter(fn ($t) => $t > $start && $t < $end)->push($start);

        return (int) $instants->map(fn ($t) => $intervals
            ->filter(fn ($i) => $i[0] <= $t && $t < $i[1])
            ->sum(fn ($i) => $i[2]))
            ->max();
    }

    public static function canBook(CarbonImmutable $date, string $time, int $partySize): bool
    {
        foreach (self::forDate($date, $partySize) as $slot) {
            if ($slot['time'] === $time) {
                return $slot['available'];
            }
        }

        return false;
    }
}
