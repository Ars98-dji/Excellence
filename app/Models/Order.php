<?php

namespace App\Models;

use App\Models\Concerns\HasPublicCode;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphOne;

class Order extends Model
{
    use HasPublicCode;

    public const CODE_PREFIX = 'C';

    public const TYPE_DELIVERY = 'delivery';
    public const TYPE_PICKUP = 'pickup';

    public const STATUS_PENDING_PAYMENT = 'pending_payment';
    public const STATUS_RECEIVED = 'received';
    public const STATUS_PREPARING = 'preparing';
    public const STATUS_READY = 'ready';
    public const STATUS_OUT_FOR_DELIVERY = 'out_for_delivery';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_CANCELLED = 'cancelled';
    public const STATUS_EXPIRED = 'expired'; // unpaid after the payment window

    /** Statuses shown on the kitchen board, in order. */
    public const ACTIVE = ['received', 'preparing', 'ready', 'out_for_delivery'];

    public const METHODS = ['mobile_money', 'paypal', 'cash'];

    protected $fillable = [
        'code', 'type', 'status', 'payment_method', 'customer_name', 'customer_phone', 'customer_email',
        'delivery_zone_id', 'address', 'address_notes', 'scheduled_for', 'notes',
        'subtotal', 'delivery_fee', 'total', 'locale', 'placed_at', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'delivery_fee' => 'integer',
            'total' => 'integer',
            'scheduled_for' => 'datetime',
            'placed_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function zone(): BelongsTo
    {
        return $this->belongsTo(DeliveryZone::class, 'delivery_zone_id');
    }

    public function payments(): MorphMany
    {
        return $this->morphMany(Payment::class, 'payable');
    }

    public function latestPayment(): MorphOne
    {
        return $this->morphOne(Payment::class, 'payable')->latestOfMany();
    }

    /** Orders the kitchen has accepted (paid online, or cash on delivery). */
    public function scopePlaced(Builder $query): void
    {
        $query->whereNotNull('placed_at');
    }

    /** The next status in the kitchen flow, which depends on delivery vs pickup. */
    public function nextStatus(): ?string
    {
        $flow = $this->type === self::TYPE_DELIVERY
            ? ['received', 'preparing', 'ready', 'out_for_delivery', 'completed']
            : ['received', 'preparing', 'ready', 'completed'];
        $i = array_search($this->status, $flow, true);

        return $i === false ? null : ($flow[$i + 1] ?? null);
    }

    /** Steps shown to the customer on the tracking page. */
    public function timeline(): array
    {
        return $this->type === self::TYPE_DELIVERY
            ? ['received', 'preparing', 'out_for_delivery', 'completed']
            : ['received', 'preparing', 'ready', 'completed'];
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, [self::STATUS_PENDING_PAYMENT, self::STATUS_RECEIVED, self::STATUS_PREPARING], true);
    }

    public function markPaid(): void
    {
        // A late payment on an expired order is still honoured: the customer was charged.
        if (in_array($this->status, [self::STATUS_PENDING_PAYMENT, self::STATUS_EXPIRED], true)) {
            $this->update(['status' => self::STATUS_RECEIVED, 'placed_at' => now()]);
        }
    }

    public function paymentDescription(): string
    {
        return __('app.payment.order', ['code' => $this->code], $this->locale);
    }
}
