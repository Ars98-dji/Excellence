<?php

namespace App\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * PayPal Orders v2. PayPal does not support XOF, so the amount is charged in EUR
 * at the fixed CFA franc peg (1 EUR = 655.957 XOF), which never drifts.
 */
class PayPalGateway implements PaymentGateway
{
    public function __construct(private readonly string $clientId, private readonly string $secret, private readonly string $mode) {}

    public static function toEur(int $xof): string
    {
        return number_format(max(0.01, $xof / config('restaurant.xof_per_eur')), 2, '.', '');
    }

    public function start(Payment $payment, Customer $customer, string $description, string $returnUrl, string $cancelUrl): void
    {
        $eur = self::toEur($payment->amount);

        $order = $this->call('post', 'v2/checkout/orders', [
            'intent' => 'CAPTURE',
            'purchase_units' => [[
                'reference_id' => 'pay-'.$payment->id,
                'description' => mb_substr($description, 0, 127),
                'amount' => ['currency_code' => 'EUR', 'value' => $eur],
            ]],
            'payment_source' => ['paypal' => ['experience_context' => [
                'brand_name' => config('restaurant.name'),
                'locale' => $customer->locale === 'en' ? 'en-GB' : 'fr-FR',
                'shipping_preference' => 'NO_SHIPPING',
                'user_action' => 'PAY_NOW',
                'return_url' => $returnUrl,
                'cancel_url' => $cancelUrl,
            ]]],
        ]);

        $link = collect($order['links'] ?? [])->firstWhere('rel', 'payer-action')
            ?? collect($order['links'] ?? [])->firstWhere('rel', 'approve');

        if (! $link) {
            throw new PaymentException('PayPal: no approval link');
        }

        $payment->fill([
            'provider_ref' => $order['id'],
            'checkout_url' => $link['href'],
            'charged_amount' => $eur,
            'charged_currency' => 'EUR',
        ])->save();
    }

    /** Captures the order once the buyer has approved it; capturing twice is harmless. */
    public function check(Payment $payment): string
    {
        $order = $this->call('get', "v2/checkout/orders/{$payment->provider_ref}");

        if (($order['status'] ?? null) === 'APPROVED') {
            $order = $this->call('post', "v2/checkout/orders/{$payment->provider_ref}/capture", [], allowUnprocessable: true);
        }

        $capture = data_get($order, 'purchase_units.0.payments.captures.0.status');

        return match (true) {
            ($order['status'] ?? null) === 'COMPLETED' && $capture === 'COMPLETED' => Payment::APPROVED,
            $capture === 'DECLINED' || $capture === 'FAILED' => Payment::DECLINED,
            ($order['status'] ?? null) === 'VOIDED' => Payment::CANCELLED,
            default => Payment::PENDING,
        };
    }

    private function call(string $method, string $path, array $body = [], bool $allowUnprocessable = false): array
    {
        $request = Http::baseUrl($this->baseUrl())->withToken($this->token())->acceptJson()->timeout(20);
        $response = $method === 'get' ? $request->get($path) : $request->withBody($body ? json_encode($body) : '{}', 'application/json')->post($path);

        if ($response->failed() && ! ($allowUnprocessable && $response->status() === 422)) {
            Log::warning('PayPal request failed', ['path' => $path, 'status' => $response->status(), 'issue' => $response->json('details.0.issue')]);
            throw new PaymentException('PayPal: '.$response->status());
        }

        return $response->json() ?? [];
    }

    private function token(): string
    {
        return Cache::remember('paypal:token:'.md5($this->clientId), now()->addMinutes(30), function () {
            $response = Http::asForm()->withBasicAuth($this->clientId, $this->secret)->timeout(20)
                ->post($this->baseUrl().'v1/oauth2/token', ['grant_type' => 'client_credentials']);

            if ($response->failed()) {
                throw new PaymentException('PayPal auth: '.$response->status());
            }

            return $response->json('access_token');
        });
    }

    private function baseUrl(): string
    {
        return $this->mode === 'live' ? 'https://api-m.paypal.com/' : 'https://api-m.sandbox.paypal.com/';
    }
}
