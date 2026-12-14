<?php

namespace App\Models;

use App\Models\Concerns\HasPublicCode;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;

class Reservation extends Model
{
    use HasPublicCode;

    public const CODE_PREFIX = 'R';

    public const STATUS_PENDING_PAYMENT = 'pending_payment';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_SEATED = 'seated';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_NO_SHOW = 'no_show';
    public const STATUS_CANCELLED = 'cancelled';
    public const STATUS_EXPIRED = 'expired';

    public const STATUSES = ['pending_payment', 'confirmed', 'seated', 'completed', 'no_show', 'cancelled', 'expired'];

    /** Transitions the team can make from the back office. */
    public const TRANSITIONS = [
        'pending_payment' => ['confirmed', 'cancelled'],
        'confirmed' => ['seated', 'no_show', 'cancelled'],
        'seated' => ['completed'],
        'completed' => [],
        'no_show' => [],
        'cancelled' => [],
        'expired' => [],
    ];

    protected $fillable = [
        'code', 'name', 'email', 'phone', 'party_size', 'date', 'time', 'occasion', 'notes',
        'status', 'deposit', 'table_label', 'locale', 'confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date:Y-m-d',
            'party_size' => 'integer',
            'deposit' => 'integer',
            'confirmed_at' => 'datetime',
        ];
    }

    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }

    public function latestPayment(): MorphOne
    {
        return $this->morphOne(Payment::class, 'payable')->latestOfMany();
    }

    /** Bookings that currently hold seats: confirmed ones, and unpaid ones still inside their payment window. */
    public function scopeHoldingSeats(Builder $query): void
    {
        $query->where(function (Builder $q) {
            $q->whereIn('status', [self::STATUS_CONFIRMED, self::STATUS_SEATED])
                ->orWhere(fn (Builder $p) => $p->where('status', self::STATUS_PENDING_PAYMENT)
                    ->where('created_at', '>=', now()->subMinutes(config('restaurant.pending_expiry_minutes'))));
        });
    }

    public function canTransitionTo(string $status): bool
    {
        return in_array($status, self::TRANSITIONS[$this->status] ?? [], true);
    }

    public function markPaid(): void
    {
        if ($this->status === self::STATUS_PENDING_PAYMENT || $this->status === self::STATUS_EXPIRED) {
            $this->update(['status' => self::STATUS_CONFIRMED, 'confirmed_at' => now()]);
        }
    }

    public function paymentDescription(): string
    {
        return __('app.payment.reservation', ['code' => $this->code, 'count' => $this->party_size], $this->locale);
    }
}
