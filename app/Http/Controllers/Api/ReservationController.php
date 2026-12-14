<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Payments\Customer;
use App\Payments\PaymentException;
use App\Payments\PaymentService;
use App\Support\Availability;
use App\Support\Expiry;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today', 'before_or_equal:'.now()->addDays(config('restaurant.booking_days_ahead'))->toDateString()],
            'time' => ['required', 'date_format:H:i'],
            'party_size' => ['required', 'integer', 'between:1,'.config('restaurant.max_party_online')],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160'],
            'phone' => ['required', 'string', 'min:8', 'max:30'],
            'occasion' => ['nullable', 'in:birthday,anniversary,business,other'],
            'notes' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['required', 'in:mobile_money,paypal'],
        ]);

        Expiry::sweep();

        // Lock so two guests cannot take the last table at the same moment.
        $reservation = Cache::lock('reservations:'.$data['date'], 10)->block(5, function () use ($data, $request) {
            if (! Availability::canBook(CarbonImmutable::parse($data['date']), $data['time'], $data['party_size'])) {
                throw ValidationException::withMessages(['time' => __('app.reservation.slot_taken')]);
            }

            return Reservation::create([
                ...collect($data)->except('payment_method')->all(),
                'deposit' => $data['party_size'] * config('restaurant.deposit_per_guest'),
                'status' => Reservation::STATUS_PENDING_PAYMENT,
                'locale' => app()->getLocale(),
            ]);
        });

        return $this->startPayment($reservation, $data['payment_method'], 201);
    }

    public function show(Reservation $reservation): JsonResponse
    {
        if ($reservation->latestPayment) {
            $this->payments->refresh($reservation->latestPayment);
        }

        return response()->json(['data' => new ReservationResource($reservation->refresh()->load('latestPayment'))]);
    }

    /** Try again after a declined or abandoned payment. */
    public function pay(Request $request, Reservation $reservation): JsonResponse
    {
        $data = $request->validate(['payment_method' => ['required', 'in:mobile_money,paypal']]);
        Expiry::sweep();
        $reservation->refresh();

        if (! in_array($reservation->status, [Reservation::STATUS_PENDING_PAYMENT, Reservation::STATUS_EXPIRED], true)) {
            throw ValidationException::withMessages(['payment_method' => __('app.payment.not_due')]);
        }
        if ($reservation->status === Reservation::STATUS_EXPIRED) {
            if (! Availability::canBook(CarbonImmutable::parse($reservation->date), $reservation->time, $reservation->party_size)) {
                throw ValidationException::withMessages(['payment_method' => __('app.reservation.slot_taken')]);
            }
            $reservation->update(['status' => Reservation::STATUS_PENDING_PAYMENT, 'created_at' => now()]);
        }

        return $this->startPayment($reservation, $data['payment_method']);
    }

    private function startPayment(Reservation $reservation, string $method, int $status = 200): JsonResponse
    {
        try {
            $payment = $this->payments->start(
                $reservation,
                $method,
                $reservation->deposit,
                new Customer($reservation->name, $reservation->phone, $reservation->email, $reservation->locale),
            );
        } catch (PaymentException) {
            return response()->json([
                'data' => new ReservationResource($reservation),
                'message' => __('app.payment.unavailable'),
            ], 502);
        }

        return response()->json([
            'data' => new ReservationResource($reservation->load('latestPayment')),
            'checkout_url' => $payment->checkout_url,
        ], $status);
    }
}
