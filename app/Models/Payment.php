<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/**
 * One attempt to collect money for an order or a reservation deposit.
 * Amounts are kept in XOF; charged_amount/currency record what the provider
 * actually billed (PayPal does not support XOF, so it is charged in EUR).
 */
class Payment extends Model
{
    public const PENDING = 'pending';
    public const APPROVED = 'approved';
    public const DECLINED = 'declined';
    public const CANCELLED = 'cancelled';

    protected $fillable = [
        'payable_type', 'payable_id', 'provider', 'provider_ref', 'amount', 'charged_amount',
        'charged_currency', 'status', 'checkout_url', 'meta', 'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'charged_amount' => 'decimal:2',
            'meta' => 'array',
            'paid_at' => 'datetime',
        ];
    }

    public function payable(): MorphTo
    {
        return $this->morphTo();
    }

    public function isPending(): bool
    {
        return $this->status === self::PENDING;
    }
}
