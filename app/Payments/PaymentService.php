<?php

namespace App\Payments;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Starts payments and settles them. Free hosting blocks provider webhooks, so the
 * status is confirmed with the provider when the customer comes back from the
 * payment page, and again whenever the tracking page is opened.
 */
class PaymentService
{
    /** mobile_money / paypal, as chosen by the customer. */
    public function gateway(string $channel): PaymentGateway
    {
        if ($channel === 'paypal') {
            $id = config('services.paypal.client_id');
            $secret = config('services.paypal.secret');

            return $id && $secret ? new PayPalGateway($id, $secret, config('services.paypal.mode')) : new DemoGateway('paypal');
        }

        $key = config('services.fedapay.secret_key');

        return $key ? new FedaPayGateway($key, config('services.fedapay.environment')) : new DemoGateway('mobile_money');
    }

    public static function isDemo(string $channel): bool
    {
        return $channel === 'paypal'
            ? ! (config('services.paypal.client_id') && config('services.paypal.secret'))
            : ! config('services.fedapay.secret_key');
    }

    public function start(Order|Reservation $payable, string $channel, int $amount, Customer $customer): Payment
    {
        $gateway = $this->gateway($channel);

        $payment = $payable->payments()->create([
            'provider' => $gateway instanceof DemoGateway ? 'demo' : ($channel === 'paypal' ? 'paypal' : 'fedapay'),
            'amount' => $amount,
            'charged_amount' => $amount,
            'charged_currency' => 'XOF',
            'status' => Payment::PENDING,
            'meta' => ['channel' => $channel],
        ]);

        try {
            $gateway->start(
                $payment,
                $customer,
                $payable->paymentDescription(),
                url("/payments/{$payment->id}/return"),
                url("/payments/{$payment->id}/cancel"),
            );
        } catch (PaymentException $e) {
            $payment->update(['status' => Payment::CANCELLED]);
            throw $e;
        }

        return $payment;
    }

    /** Asks the provider for the outcome and applies it. Safe to call any number of times. */
    public function refresh(Payment $payment): Payment
    {
        if (! $payment->isPending() || ! $payment->provider_ref) {
            return $payment;
        }

        try {
            $status = $this->gateway($payment->meta['channel'] ?? 'mobile_money')->check($payment);
        } catch (PaymentException $e) {
            Log::info('Payment status check deferred', ['payment' => $payment->id, 'reason' => $e->getMessage()]);

            return $payment;
        }

        return $this->settle($payment, $status);
    }

    public function settle(Payment $payment, string $status): Payment
    {
        if ($status === Payment::PENDING) {
            return $payment;
        }

        DB::transaction(function () use ($payment, $status) {
            $locked = Payment::lockForUpdate()->find($payment->id);
            if (! $locked->isPending()) {
                return;
            }
            $locked->update(['status' => $status, 'paid_at' => $status === Payment::APPROVED ? now() : null]);
            if ($status === Payment::APPROVED) {
                $locked->payable->markPaid();
            }
        });

        return $payment->refresh();
    }
}
