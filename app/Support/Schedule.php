<?php

namespace App\Support;

use Carbon\CarbonImmutable;

/**
 * Opening hours from config/restaurant.php, expressed as bookable time slots.
 * All times are local (app timezone: Africa/Porto-Novo).
 */
class Schedule
{
    /** @return list<array{0: string, 1: string}> service windows for a date */
    public static function services(CarbonImmutable $date): array
    {
        return config('restaurant.services')[$date->isoWeekday()] ?? [];
    }

    public static function isOpenOn(CarbonImmutable $date): bool
    {
        return self::services($date) !== [];
    }

    /** @return list<string> "HH:MM" slots for a date, every slot_minutes inside each service */
    public static function slots(CarbonImmutable $date): array
    {
        $step = config('restaurant.slot_minutes');
        $slots = [];
        foreach (self::services($date) as [$from, $to]) {
            $t = $date->setTimeFromTimeString($from);
            $end = $date->setTimeFromTimeString($to);
            while ($t <= $end) {
                $slots[] = $t->format('H:i');
                $t = $t->addMinutes($step);
            }
        }

        return $slots;
    }

    public static function isSlot(CarbonImmutable $date, string $time): bool
    {
        return in_array($time, self::slots($date), true);
    }

    /** Whether the kitchen is taking orders for "as soon as possible" right now. */
    public static function isOpenNow(?CarbonImmutable $now = null): bool
    {
        $now ??= CarbonImmutable::now();
        foreach (self::services($now->startOfDay()) as [$from, $to]) {
            // Orders open 30 minutes before service and close at the last seating.
            if ($now->between($now->setTimeFromTimeString($from)->subMinutes(30), $now->setTimeFromTimeString($to))) {
                return true;
            }
        }

        return false;
    }

    /**
     * Time slots a delivery or pickup can be scheduled for: the rest of today,
     * then the next opening day, starting at least pickup_lead_minutes from now.
     *
     * @return list<array{date: string, time: string, at: string}>
     */
    public static function orderSlots(?CarbonImmutable $now = null): array
    {
        $now ??= CarbonImmutable::now();
        $earliest = $now->addMinutes(config('restaurant.pickup_lead_minutes'));
        $result = [];
        $days = 0;

        for ($d = 0; $d < 8 && $days < 2; $d++) {
            $date = $now->startOfDay()->addDays($d);
            $found = false;
            foreach (self::slots($date) as $time) {
                $at = $date->setTimeFromTimeString($time);
                if ($at >= $earliest) {
                    $result[] = ['date' => $date->toDateString(), 'time' => $time, 'at' => $at->toIso8601String()];
                    $found = true;
                }
            }
            $days += $found ? 1 : 0;
        }

        return $result;
    }
}
