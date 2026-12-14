<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Support\Expiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = $request->validate(['date' => ['nullable', 'date_format:Y-m-d']])['date'] ?? today()->toDateString();
        Expiry::sweep();

        $reservations = Reservation::with('latestPayment')->whereDate('date', $date)
            ->whereNotIn('status', [Reservation::STATUS_EXPIRED])
            ->orderBy('time')->get();

        $holding = $reservations->whereIn('status', [Reservation::STATUS_CONFIRMED, Reservation::STATUS_SEATED, Reservation::STATUS_COMPLETED]);

        return response()->json([
            'date' => $date,
            'summary' => [
                'bookings' => $holding->count(),
                'covers' => (int) $holding->sum('party_size'),
                'lunch_covers' => (int) $holding->filter(fn ($r) => $r->time < '16:00')->sum('party_size'),
                'dinner_covers' => (int) $holding->filter(fn ($r) => $r->time >= '16:00')->sum('party_size'),
                'capacity' => config('restaurant.seats'),
            ],
            'data' => ReservationResource::collection($reservations),
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $reservation = Reservation::findOrFail($id);
        $data = $request->validate([
            'status' => ['sometimes', Rule::in(Reservation::STATUSES)],
            'table_label' => ['sometimes', 'nullable', 'string', 'max:20'],
        ]);

        if (isset($data['status']) && $data['status'] !== $reservation->status && ! $reservation->canTransitionTo($data['status'])) {
            throw ValidationException::withMessages(['status' => __('app.reservation.invalid_transition')]);
        }
        if (($data['status'] ?? null) === Reservation::STATUS_CONFIRMED && ! $reservation->confirmed_at) {
            $data['confirmed_at'] = now();
        }

        $reservation->update($data);

        return response()->json(['data' => new ReservationResource($reservation->load('latestPayment'))]);
    }
}
