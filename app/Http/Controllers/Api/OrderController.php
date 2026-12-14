<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\DeliveryZone;
use App\Models\Dish;
use App\Models\Order;
use App\Payments\Customer;
use App\Payments\PaymentException;
use App\Payments\PaymentService;
use App\Support\Schedule;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => ['required', Rule::in([Order::TYPE_DELIVERY, Order::TYPE_PICKUP])],
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.dish_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'between:1,20'],
            'items.*.notes' => ['nullable', 'string', 'max:120'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'min:8', 'max:30'],
            'customer_email' => ['nullable', 'email', 'max:160'],
            'delivery_zone_id' => ['required_if:type,delivery', 'nullable', 'integer'],
            'address' => ['required_if:type,delivery', 'nullable', 'string', 'max:255'],
            'address_notes' => ['nullable', 'string', 'max:255'],
            'scheduled_for' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
            'payment_method' => ['required', Rule::in(Order::METHODS)],
        ]);

        // Prices always come from the database, never from the browser.
        $dishes = Dish::orderable()->whereIn('id', collect($data['items'])->pluck('dish_id'))->get()->keyBy('id');
        foreach ($data['items'] as $i => $item) {
            if (! $dishes->has($item['dish_id'])) {
                throw ValidationException::withMessages(["items.$i.dish_id" => __('app.order.dish_unavailable')]);
            }
        }

        $zone = null;
        if ($data['type'] === Order::TYPE_DELIVERY) {
            $zone = DeliveryZone::where('is_active', true)->find($data['delivery_zone_id']);
            if (! $zone) {
                throw ValidationException::withMessages(['delivery_zone_id' => __('app.order.zone_invalid')]);
            }
        }

        $scheduled = $this->resolveSchedule($data['scheduled_for'] ?? null);

        $subtotal = collect($data['items'])->sum(fn ($item) => $dishes[$item['dish_id']]->price * $item['quantity']);
        if ($zone && $subtotal < $zone->min_order) {
            throw ValidationException::withMessages(['items' => __('app.order.min_order', ['amount' => number_format($zone->min_order, 0, ',', ' ')])]);
        }
        $fee = $zone?->fee ?? 0;
        $cash = $data['payment_method'] === 'cash';

        $order = DB::transaction(function () use ($data, $dishes, $zone, $scheduled, $subtotal, $fee, $cash) {
            $order = Order::create([
                'type' => $data['type'],
                'status' => $cash ? Order::STATUS_RECEIVED : Order::STATUS_PENDING_PAYMENT,
                'payment_method' => $data['payment_method'],
                'customer_name' => $data['customer_name'],
                'customer_phone' => $data['customer_phone'],
                'customer_email' => $data['customer_email'] ?? null,
                'delivery_zone_id' => $zone?->id,
                'address' => $zone ? $data['address'] : null,
                'address_notes' => $zone ? ($data['address_notes'] ?? null) : null,
                'scheduled_for' => $scheduled,
                'notes' => $data['notes'] ?? null,
                'subtotal' => $subtotal,
                'delivery_fee' => $fee,
                'total' => $subtotal + $fee,
                'locale' => app()->getLocale(),
                'placed_at' => $cash ? now() : null,
            ]);

            foreach ($data['items'] as $item) {
                $dish = $dishes[$item['dish_id']];
                $order->items()->create([
                    'dish_id' => $dish->id,
                    'name' => $dish->translate('name', 'fr'),
                    'unit_price' => $dish->price,
                    'quantity' => $item['quantity'],
                    'notes' => $item['notes'] ?? null,
                ]);
            }

            return $order;
        });

        if ($cash) {
            return response()->json(['data' => new OrderResource($order->load(['items', 'zone'])), 'checkout_url' => null], 201);
        }

        return $this->startPayment($order, $data['payment_method'], 201);
    }

    public function show(Order $order): JsonResponse
    {
        if ($order->latestPayment) {
            $this->payments->refresh($order->latestPayment);
        }

        return response()->json(['data' => new OrderResource($order->refresh()->load(['items', 'zone', 'latestPayment']))]);
    }

    public function pay(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate(['payment_method' => ['required', 'in:mobile_money,paypal']]);

        if (! in_array($order->status, [Order::STATUS_PENDING_PAYMENT, Order::STATUS_EXPIRED], true)) {
            throw ValidationException::withMessages(['payment_method' => __('app.payment.not_due')]);
        }
        $order->update(['status' => Order::STATUS_PENDING_PAYMENT, 'payment_method' => $data['payment_method'], 'created_at' => now()]);

        return $this->startPayment($order, $data['payment_method']);
    }

    /** null = as soon as possible (kitchen open now); otherwise must be one of the offered slots. */
    private function resolveSchedule(?string $value): ?CarbonImmutable
    {
        if ($value === null) {
            if (! Schedule::isOpenNow()) {
                throw ValidationException::withMessages(['scheduled_for' => __('app.order.closed_now')]);
            }

            return null;
        }

        $at = CarbonImmutable::parse($value)->setTimezone(config('app.timezone'))->seconds(0);
        $valid = collect(Schedule::orderSlots())->contains(fn ($slot) => CarbonImmutable::parse($slot['at'])->equalTo($at));
        if (! $valid) {
            throw ValidationException::withMessages(['scheduled_for' => __('app.order.slot_invalid')]);
        }

        return $at;
    }

    private function startPayment(Order $order, string $method, int $status = 200): JsonResponse
    {
        try {
            $payment = $this->payments->start(
                $order,
                $method,
                $order->total,
                new Customer($order->customer_name, $order->customer_phone, $order->customer_email, $order->locale),
            );
        } catch (PaymentException) {
            return response()->json([
                'data' => new OrderResource($order->load(['items', 'zone'])),
                'message' => __('app.payment.unavailable'),
            ], 502);
        }

        return response()->json([
            'data' => new OrderResource($order->load(['items', 'zone', 'latestPayment'])),
            'checkout_url' => $payment->checkout_url,
        ], $status);
    }
}
