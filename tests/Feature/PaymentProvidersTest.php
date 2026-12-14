<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Payment;
use App\Payments\Customer;
use App\Payments\PaymentException;
use App\Payments\PaymentService;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** Provider integrations, with the HTTP APIs faked to their documented responses. */
class PaymentProvidersTest extends TestCase
{
    use RefreshDatabase;

    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
        $this->order = Order::where('status', Order::STATUS_EXPIRED)->first();
        $this->order->update(['status' => Order::STATUS_PENDING_PAYMENT, 'placed_at' => null]);
    }

    private function customer(): Customer
    {
        return new Customer('Awa Bello', '+229 01 90 00 00 00', 'awa@example.com', 'fr');
    }

    public function test_fedapay_flow(): void
    {
        config(['services.fedapay.secret_key' => 'sk_sandbox_test', 'services.fedapay.environment' => 'sandbox']);
        Http::fake([
            'sandbox-api.fedapay.com/v1/transactions' => Http::response(['v1/transaction' => ['klass' => 'v1/transaction', 'id' => 4242, 'status' => 'pending']]),
            'sandbox-api.fedapay.com/v1/transactions/4242/token' => Http::response(['token' => 'tok', 'url' => 'https://sandbox-process.fedapay.com/tok']),
            'sandbox-api.fedapay.com/v1/transactions/4242' => Http::response(['v1/transaction' => ['klass' => 'v1/transaction', 'id' => 4242, 'status' => 'approved']]),
        ]);

        $payment = app(PaymentService::class)->start($this->order, 'mobile_money', $this->order->total, $this->customer());

        $this->assertSame('fedapay', $payment->provider);
        $this->assertSame('https://sandbox-process.fedapay.com/tok', $payment->checkout_url);
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/transactions')
            && $r['amount'] === $this->order->total && $r['currency']['iso'] === 'XOF'
            && str_contains($r['callback_url'], "/payments/{$payment->id}/return")
            && $r->hasHeader('Authorization', 'Bearer sk_sandbox_test'));

        // Customer comes back from FedaPay: the status is read from the API, not from the URL.
        $this->get("/payments/{$payment->id}/return?id=4242&status=declined")
            ->assertRedirect("/order/{$this->order->code}?payment=approved");
        $this->assertSame(Order::STATUS_RECEIVED, $this->order->fresh()->status);
    }

    public function test_paypal_charges_euros_and_captures_on_return(): void
    {
        config(['services.paypal.client_id' => 'id', 'services.paypal.secret' => 'secret', 'services.paypal.mode' => 'sandbox']);
        Http::fake([
            'api-m.sandbox.paypal.com/v1/oauth2/token' => Http::response(['access_token' => 'A21']),
            'api-m.sandbox.paypal.com/v2/checkout/orders' => Http::response(['id' => 'PP1', 'status' => 'PAYER_ACTION_REQUIRED', 'links' => [['rel' => 'payer-action', 'href' => 'https://www.sandbox.paypal.com/checkoutnow?token=PP1']]]),
            'api-m.sandbox.paypal.com/v2/checkout/orders/PP1' => Http::response(['id' => 'PP1', 'status' => 'APPROVED']),
            'api-m.sandbox.paypal.com/v2/checkout/orders/PP1/capture' => Http::response(['id' => 'PP1', 'status' => 'COMPLETED', 'purchase_units' => [['payments' => ['captures' => [['status' => 'COMPLETED']]]]]]),
        ]);

        $payment = app(PaymentService::class)->start($this->order, 'paypal', 32750, $this->customer());

        $this->assertSame('EUR', $payment->charged_currency);
        $this->assertSame('49.93', $payment->charged_amount); // 32 750 / 655.957
        Http::assertSent(fn (Request $r) => str_ends_with($r->url(), '/v2/checkout/orders') && $r['purchase_units'][0]['amount'] === ['currency_code' => 'EUR', 'value' => '49.93']);

        $this->get("/payments/{$payment->id}/return?token=PP1")->assertRedirect("/order/{$this->order->code}?payment=approved");
        $this->assertSame(Payment::APPROVED, $payment->fresh()->status);
    }

    public function test_paypal_cancel_marks_the_attempt_cancelled(): void
    {
        config(['services.paypal.client_id' => 'id', 'services.paypal.secret' => 'secret']);
        Http::fake([
            '*/v1/oauth2/token' => Http::response(['access_token' => 'A21']),
            '*/v2/checkout/orders' => Http::response(['id' => 'PP2', 'links' => [['rel' => 'payer-action', 'href' => 'https://paypal.test/PP2']]]),
            '*/v2/checkout/orders/PP2' => Http::response(['id' => 'PP2', 'status' => 'PAYER_ACTION_REQUIRED']),
        ]);
        $payment = app(PaymentService::class)->start($this->order, 'paypal', 10000, $this->customer());

        $this->get("/payments/{$payment->id}/cancel")->assertRedirect("/order/{$this->order->code}?payment=cancelled");
        $this->assertSame(Order::STATUS_PENDING_PAYMENT, $this->order->fresh()->status);
    }

    public function test_provider_outage_returns_a_clear_error(): void
    {
        config(['services.fedapay.secret_key' => 'sk_sandbox_test']);
        Http::fake(['*' => Http::response(['message' => 'down'], 503)]);

        $this->expectException(PaymentException::class);
        app(PaymentService::class)->start($this->order, 'mobile_money', 1000, $this->customer());
    }

    public function test_settling_twice_has_no_effect(): void
    {
        $service = app(PaymentService::class);
        $payment = $service->start($this->order, 'mobile_money', 1000, $this->customer());

        $service->settle($payment, Payment::APPROVED);
        $service->settle($payment->fresh(), Payment::DECLINED);

        $this->assertSame(Payment::APPROVED, $payment->fresh()->status);
    }
}
