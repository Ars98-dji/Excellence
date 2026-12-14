<?php

namespace App\Payments;

use App\Models\Payment;
use Illuminate\Support\Str;

/**
 * Used when no provider keys are configured, so the public demo works end to end
 * without moving money. The checkout page clearly says it is a simulation.
 */
class DemoGateway implements PaymentGateway
{
    public function __construct(private readonly string $channel) {}

    public function start(Payment $payment, Customer $customer, string $description, string $returnUrl, string $cancelUrl): void
    {
        $token = Str::random(32);
        $isPaypal = $this->channel === 'paypal';

        $payment->fill([
            'provider_ref' => 'demo_'.Str::lower(Str::random(10)),
            'checkout_url' => url("/checkout/demo/{$payment->id}?token={$token}"),
            'charged_amount' => $isPaypal ? PayPalGateway::toEur($payment->amount) : $payment->amount,
            'charged_currency' => $isPaypal ? 'EUR' : 'XOF',
            'meta' => ['demo_token' => $token, 'channel' => $this->channel, 'return_url' => $returnUrl, 'cancel_url' => $cancelUrl],
        ])->save();
    }

    /** The outcome is set by the simulated checkout page; nothing to ask. */
    public function check(Payment $payment): string
    {
        return $payment->status;
    }
}
