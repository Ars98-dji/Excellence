<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Reservation */
class ReservationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $admin = $request->is('api/admin/*');

        return [
            'id' => $admin ? $this->id : null,
            'code' => $this->code,
            'name' => $this->name,
            'email' => $admin ? $this->email : null,
            'phone' => $admin ? $this->phone : null,
            'party_size' => $this->party_size,
            'date' => $this->date->toDateString(),
            'time' => $this->time,
            'occasion' => $this->occasion,
            'notes' => $admin ? $this->notes : null,
            'status' => $this->status,
            'transitions' => $admin ? \App\Models\Reservation::TRANSITIONS[$this->status] ?? [] : null,
            'deposit' => $this->deposit,
            'table_label' => $this->table_label,
            'payment' => $this->whenLoaded('latestPayment', fn () => $this->latestPayment ? new PaymentResource($this->latestPayment) : null),
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}
