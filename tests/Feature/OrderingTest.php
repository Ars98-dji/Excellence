<?php

namespace Tests\Feature;

use App\Models\DeliveryZone;
use App\Models\Dish;
use App\Models\Order;
use App\Models\Payment;
use Carbon\CarbonImmutable;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class OrderingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Tuesday 13:00: lunch service is open.
        Carbon::setTestNow(CarbonImmutable::parse('2026-12-15 13:00', 'Africa/Porto-Novo'));
        $this->seed(DemoSeeder::class);
    }

    private function payload(array $overrides = []): array
    {
        $dish = Dish::orderable()->where('price', '>=', 9000)->first();

        return array_merge([
            'type' => 'delivery',
            'items' => [['dish_id' => $dish->id, 'quantity' => 2]],
            'customer_name' => 'Awa Bello',
            'customer_phone' => '+229 01 90 00 00 00',
            'delivery_zone_id' => DeliveryZone::where('min_order', '<=', 10000)->first()->id,
            'address' => 'Rue 12.143, villa 24',
            'payment_method' => 'mobile_money',
        ], $overrides);
    }

    public function test_menu_is_localized(): void
    {
        $this->getJson('/api/menu', ['X-Locale' => 'en'])->assertOk()->assertJsonPath('data.0.name', 'Starters');
        $this->getJson('/api/menu', ['X-Locale' => 'fr'])->assertJsonPath('data.0.name', 'Entrées');
    }

    public function test_prices_come_from_the_database(): void
    {
        $dish = Dish::orderable()->where('price', '>=', 9000)->first();
        $zone = DeliveryZone::where('min_order', '<=', 10000)->first();

        $res = $this->postJson('/api/orders', $this->payload(['items' => [['dish_id' => $dish->id, 'quantity' => 2, 'unit_price' => 1]], 'total' => 1]))
            ->assertCreated();

        $this->assertSame($dish->price * 2 + $zone->fee, $res->json('data.total'));
        $this->assertNotNull($res->json('checkout_url'));
        $this->assertSame('pending_payment', $res->json('data.status'));
    }

    public function test_dine_in_only_and_sold_out_dishes_are_refused(): void
    {
        $dineIn = Dish::where('is_orderable', false)->first();
        $soldOut = Dish::where('is_available', false)->first();

        $this->postJson('/api/orders', $this->payload(['items' => [['dish_id' => $dineIn->id, 'quantity' => 1]]]))
            ->assertUnprocessable()->assertJsonValidationErrors('items.0.dish_id');
        $this->postJson('/api/orders', $this->payload(['items' => [['dish_id' => $soldOut->id, 'quantity' => 1]]]))
            ->assertUnprocessable()->assertJsonValidationErrors('items.0.dish_id');
    }

    public function test_zone_minimum_is_enforced(): void
    {
        $zone = DeliveryZone::orderByDesc('min_order')->first();
        $cheap = Dish::orderable()->orderBy('price')->first();

        $this->postJson('/api/orders', $this->payload(['delivery_zone_id' => $zone->id, 'items' => [['dish_id' => $cheap->id, 'quantity' => 1]]]))
            ->assertUnprocessable()->assertJsonValidationErrors('items');
    }

    public function test_asap_is_refused_when_the_kitchen_is_closed(): void
    {
        Carbon::setTestNow(CarbonImmutable::parse('2026-12-15 16:30', 'Africa/Porto-Novo'));

        $this->postJson('/api/orders', $this->payload())->assertUnprocessable()->assertJsonValidationErrors('scheduled_for');

        $slot = $this->getJson('/api/order-options')->json('slots.0.at');
        $this->postJson('/api/orders', $this->payload(['scheduled_for' => $slot]))->assertCreated();
        $this->postJson('/api/orders', $this->payload(['scheduled_for' => '2026-12-15T03:00:00+01:00']))->assertUnprocessable();
    }

    public function test_cash_order_goes_straight_to_the_kitchen(): void
    {
        $res = $this->postJson('/api/orders', $this->payload(['type' => 'pickup', 'payment_method' => 'cash', 'delivery_zone_id' => null, 'address' => null]))
            ->assertCreated()->assertJsonPath('checkout_url', null)->assertJsonPath('data.status', 'received');

        $this->assertSame(0, $res->json('data.delivery_fee'));
    }

    public function test_demo_payment_confirms_the_order_and_cannot_be_replayed(): void
    {
        $res = $this->postJson('/api/orders', $this->payload())->assertCreated();
        $payment = Payment::latest('id')->first();
        $token = $payment->meta['demo_token'];

        $this->getJson("/api/payments/{$payment->id}/demo?token=wrong")->assertNotFound();
        $this->postJson("/api/payments/{$payment->id}/demo", ['token' => $token, 'outcome' => 'approve'])
            ->assertOk()->assertJsonPath('redirect', '/order/'.$res->json('data.code').'?payment=approved');

        $this->getJson('/api/orders/'.$res->json('data.code'))->assertJsonPath('data.status', 'received')->assertJsonPath('data.payment.status', 'approved');
        $this->postJson("/api/payments/{$payment->id}/demo", ['token' => $token, 'outcome' => 'decline'])->assertUnprocessable();
    }

    public function test_declined_payment_can_be_retried(): void
    {
        $code = $this->postJson('/api/orders', $this->payload())->json('data.code');
        $payment = Payment::latest('id')->first();
        $this->postJson("/api/payments/{$payment->id}/demo", ['token' => $payment->meta['demo_token'], 'outcome' => 'decline']);

        $this->getJson("/api/orders/{$code}")->assertJsonPath('data.status', 'pending_payment')->assertJsonPath('data.payment.status', 'declined');
        $this->postJson("/api/orders/{$code}/pay", ['payment_method' => 'paypal'])->assertOk()->assertJsonStructure(['checkout_url']);
        $this->assertSame('EUR', Payment::latest('id')->first()->charged_currency);
    }

    public function test_tracking_does_not_expose_the_phone_number(): void
    {
        $code = $this->postJson('/api/orders', $this->payload())->json('data.code');

        $this->getJson("/api/orders/{$code}")->assertOk()->assertJsonPath('data.customer_phone', null)->assertJsonPath('data.id', null);
        $this->getJson('/api/orders/C-NOPE1234')->assertNotFound();
    }

    public function test_unpaid_orders_expire(): void
    {
        $code = $this->postJson('/api/orders', $this->payload())->json('data.code');
        Carbon::setTestNow(now()->addMinutes(31));

        \App\Support\Expiry::sweep();
        $this->assertSame(Order::STATUS_EXPIRED, Order::where('code', $code)->value('status'));
    }
}
