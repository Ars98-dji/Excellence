<?php

namespace App\Payments;

use App\Models\Payment;

interface PaymentGateway
{
    /** Registers the payment with the provider and fills provider_ref, checkout_url and charged amount. */
    public function start(Payment $payment, Customer $customer, string $description, string $returnUrl, string $cancelUrl): void;

    /**
     * Asks the provider for the real outcome. Never trust the browser redirect alone.
     *
     * @return string one of Payment::PENDING, APPROVED, DECLINED, CANCELLED
     */
    public function check(Payment $payment): string;
}
