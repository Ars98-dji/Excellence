<?php

namespace App\Payments;

use App\Models\Payment;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * FedaPay: MTN MoMo, Moov Money and cards in XOF.
 * Flow: create a transaction, get a payment-page token, redirect the customer,
 * then read the transaction status back from the API.
 */
class FedaPayGateway implements PaymentGateway
{
    public function __construct(private readonly string $secretKey, private readonly string $environment) {}

    public function start(Payment $payment, Customer $customer, string $description, string $returnUrl, string $cancelUrl): void
    {
        [$first, $last] = $customer->splitName();
        $customerData = ['firstname' => $first, 'lastname' => $last];
        if ($customer->email) {
            $customerData['email'] = $customer->email;
        }
        $phone = preg_replace('/\D/', '', $customer->phone);
        if (strlen($phone) >= 8) {
            $customerData['phone_number'] = ['number' => $phone, 'country' => 'bj'];
        }

        $transaction = $this->unwrap($this->request('post', 'transactions', [
            'description' => $description,
            'amount' => $payment->amount,
            'currency' => ['iso' => 'XOF'],
            'callback_url' => $returnUrl,
            'customer' => $customerData,
            'merchant_reference' => 'pay-'.$payment->id.'-'.now()->timestamp,
        ]));

        $token = $this->request('post', "transactions/{$transaction['id']}/token");

        $payment->fill([
            'provider_ref' => (string) $transaction['id'],
            'checkout_url' => $token['url'],
            'charged_amount' => $payment->amount,
            'charged_currency' => 'XOF',
        ])->save();
    }

    public function check(Payment $payment): string
    {
        $transaction = $this->unwrap($this->request('get', "transactions/{$payment->provider_ref}"));

        return match ($transaction['status'] ?? null) {
            'approved', 'transferred' => Payment::APPROVED,
            'declined' => Payment::DECLINED,
            'canceled', 'refunded' => Payment::CANCELLED,
            default => Payment::PENDING,
        };
    }

    private function request(string $method, string $path, array $body = []): array
    {
        $response = $this->client()->{$method}($path, $body ?: null);

        if ($response->failed()) {
            Log::warning('FedaPay request failed', ['path' => $path, 'status' => $response->status(), 'body' => $response->json('message')]);
            throw new PaymentException('FedaPay: '.$response->status());
        }

        return $response->json();
    }

    private function client(): PendingRequest
    {
        $base = $this->environment === 'live' ? 'https://api.fedapay.com/v1/' : 'https://sandbox-api.fedapay.com/v1/';

        return Http::baseUrl($base)->withToken($this->secretKey)->acceptJson()->asJson()->timeout(20);
    }

    /** FedaPay wraps resources as {"v1/transaction": {...}}. */
    private function unwrap(array $data): array
    {
        foreach ($data as $value) {
            if (is_array($value) && isset($value['klass'])) {
                return $value;
            }
        }

        return $data;
    }
}
