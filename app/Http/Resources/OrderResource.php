<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $admin = $request->is('api/admin/*');

        return [
            'id' => $admin ? $this->id : null,
            'code' => $this->code,
            'type' => $this->type,
            'status' => $this->status,
            'next_status' => $admin ? $this->nextStatus() : null,
            'timeline' => $this->timeline(),
            'payment_method' => $this->payment_method,
            'customer_name' => $this->customer_name,
            'customer_phone' => $admin ? $this->customer_phone : null,
            'zone' => $this->whenLoaded('zone', fn () => $this->zone ? ['name' => $this->zone->name, 'eta_minutes' => $this->zone->eta_minutes] : null),
            'address' => $this->address,
            'address_notes' => $admin ? $this->address_notes : null,
            'notes' => $admin ? $this->notes : null,
            'scheduled_for' => $this->scheduled_for?->toIso8601String(),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($i) => [
                'name' => $i->name, 'quantity' => $i->quantity, 'unit_price' => $i->unit_price, 'notes' => $i->notes,
            ])),
            'subtotal' => $this->subtotal,
            'delivery_fee' => $this->delivery_fee,
            'total' => $this->total,
            'can_cancel' => $this->canBeCancelled(),
            'payment' => $this->whenLoaded('latestPayment', fn () => $this->latestPayment ? new PaymentResource($this->latestPayment) : null),
            'created_at' => $this->created_at->toIso8601String(),
            'placed_at' => $this->placed_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
        ];
    }
}
