<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Payment */
class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'provider' => $this->provider,
            'channel' => $this->meta['channel'] ?? null,
            'status' => $this->status,
            'amount' => $this->amount,
            'charged_amount' => (float) $this->charged_amount,
            'charged_currency' => $this->charged_currency,
            'paid_at' => $this->paid_at?->toIso8601String(),
        ];
    }
}
