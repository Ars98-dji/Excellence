<?php

namespace Tests\Feature;

use App\Models\Payment;
use App\Models\Reservation;
use Carbon\CarbonImmutable;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ReservationTest extends TestCase
{
    use RefreshDatabase;

    private string $date = '2026-12-20'; // a Sunday: lunch only

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(CarbonImmutable::parse('2026-12-15 10:00', 'Africa/Porto-Novo'));
        $this->seed(DemoSeeder::class);
        Reservation::query()->delete();
    }

    private function book(array $overrides = [])
    {
        return $this->postJson('/api/reservations', array_merge([
            'date' => $this->date, 'time' => '12:30', 'party_size' => 4,
            'name' => 'Awa Bello', 'email' => 'awa@example.com', 'phone' => '+229 01 90 00 00 00',
            'payment_method' => 'mobile_money',
        ], $overrides));
    }

    public function test_availability_follows_opening_hours(): void
    {
        $slots = collect($this->getJson("/api/availability?date={$this->date}&party_size=2")->assertOk()->json('slots'))->pluck('time');
        $this->assertSame(['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00'], $slots->all());

        $this->book(['time' => '19:30'])->assertUnprocessable()->assertJsonValidationErrors('time');
        $this->getJson('/api/availability?date=2026-12-10&party_size=2')->assertUnprocessable();
    }

    public function test_deposit_is_charged_per_guest(): void
    {
        $this->book()->assertCreated()->assertJsonPath('data.deposit', 4 * config('restaurant.deposit_per_guest'))
            ->assertJsonPath('data.status', 'pending_payment');
    }

    public function test_slots_fill_up_including_overlapping_times(): void
    {
        config(['restaurant.seats' => 10]);
        $this->book(['party_size' => 8])->assertCreated();

        // 8 guests 12:30–14:30. A table of 4 at 13:30 would make 12 seats at once; at 14:30 the first table has left.
        // A table of 2 at 13:30 then peaks at 10 (8 + 2), then 6 (4 + 2) once the first table leaves.
        $this->book(['time' => '13:30', 'party_size' => 4])->assertUnprocessable()->assertJsonValidationErrors('time');
        $this->book(['time' => '14:30', 'party_size' => 4])->assertCreated();
        $this->book(['time' => '13:30', 'party_size' => 2])->assertCreated();
    }

    public function test_expired_unpaid_booking_frees_its_seats(): void
    {
        config(['restaurant.seats' => 10]);
        $this->book(['party_size' => 8])->assertCreated();
        Carbon::setTestNow(now()->addMinutes(31));

        $this->book(['party_size' => 8])->assertCreated();
    }

    public function test_paid_deposit_confirms_the_booking(): void
    {
        $code = $this->book()->json('data.code');
        $payment = Payment::latest('id')->first();
        $this->postJson("/api/payments/{$payment->id}/demo", ['token' => $payment->meta['demo_token'], 'outcome' => 'approve'])->assertOk();

        $this->getJson("/api/reservations/{$code}")->assertJsonPath('data.status', 'confirmed')->assertJsonPath('data.email', null);
    }
}
