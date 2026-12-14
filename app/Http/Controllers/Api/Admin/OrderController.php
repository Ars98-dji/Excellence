<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Support\Expiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /** scope=active: the kitchen board. scope=history: finished orders for a day. */
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'scope' => ['nullable', 'in:active,history'],
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);
        Expiry::sweep();

        $query = Order::with(['items', 'zone', 'latestPayment']);

        if (($data['scope'] ?? 'active') === 'active') {
            $query->whereIn('status', Order::ACTIVE)->orderByRaw('COALESCE(scheduled_for, placed_at)');
        } else {
            $query->whereIn('status', [Order::STATUS_COMPLETED, Order::STATUS_CANCELLED])
                ->whereDate('placed_at', $data['date'] ?? today())
                ->latest('placed_at');
        }

        return response()->json(['data' => OrderResource::collection($query->limit(200)->get())]);
    }

    public function advance(int $id): JsonResponse
    {
        $order = Order::findOrFail($id);
        $next = $order->nextStatus();

        if (! $next) {
            throw ValidationException::withMessages(['status' => __('app.order.cannot_advance')]);
        }

        $order->update(['status' => $next, 'completed_at' => $next === Order::STATUS_COMPLETED ? now() : null]);

        return response()->json(['data' => new OrderResource($order->load(['items', 'zone', 'latestPayment']))]);
    }

    public function cancel(int $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        if (! $order->canBeCancelled()) {
            throw ValidationException::withMessages(['status' => __('app.order.cannot_cancel')]);
        }

        $order->update(['status' => Order::STATUS_CANCELLED]);

        return response()->json(['data' => new OrderResource($order->load(['items', 'zone', 'latestPayment']))]);
    }
}
