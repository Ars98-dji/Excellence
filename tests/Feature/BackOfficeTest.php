<?php

namespace Tests\Feature;

use App\Models\Dish;
use App\Models\Order;
use App\Models\Reservation;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BackOfficeTest extends TestCase
{
    use RefreshDatabase;

    private User $manager;
    private User $staff;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
        $this->manager = User::where('email', config('demo.email'))->first();
        $this->staff = User::create(['name' => 'Cuisine', 'email' => 'cuisine@example.com', 'password' => 'secret123', 'role' => User::ROLE_STAFF]);
    }

    public function test_guests_are_rejected(): void
    {
        $this->getJson('/api/admin/overview')->assertUnauthorized();
        $this->getJson('/api/admin/orders')->assertUnauthorized();
    }

    public function test_overview(): void
    {
        $this->actingAs($this->manager)->getJson('/api/admin/overview')->assertOk()
            ->assertJsonStructure(['kpis' => ['revenue_today', 'active_orders', 'covers_today'], 'revenue', 'top_dishes', 'upcoming'])
            ->assertJsonCount(14, 'revenue');
    }

    public function test_kitchen_flow_depends_on_order_type(): void
    {
        $this->actingAs($this->staff);
        $delivery = Order::where('type', 'delivery')->where('status', 'ready')->first()
            ?? tap(Order::where('type', 'delivery')->where('status', 'preparing')->first())->update(['status' => 'ready']);
        $pickup = Order::where('type', 'pickup')->where('status', 'ready')->first();

        $this->postJson("/api/admin/orders/{$delivery->id}/advance")->assertJsonPath('data.status', 'out_for_delivery');
        $this->postJson("/api/admin/orders/{$pickup->id}/advance")->assertJsonPath('data.status', 'completed');
        $this->postJson("/api/admin/orders/{$pickup->id}/advance")->assertUnprocessable();
        $this->postJson("/api/admin/orders/{$delivery->id}/cancel")->assertUnprocessable();
    }

    public function test_reservation_transitions_are_guarded(): void
    {
        $r = Reservation::where('status', 'confirmed')->first();
        $this->actingAs($this->staff);

        $this->patchJson("/api/admin/reservations/{$r->id}", ['status' => 'completed'])->assertUnprocessable();
        $this->patchJson("/api/admin/reservations/{$r->id}", ['status' => 'seated', 'table_label' => 'T4'])
            ->assertOk()->assertJsonPath('data.status', 'seated')->assertJsonPath('data.table_label', 'T4');
    }

    public function test_staff_can_mark_sold_out_but_not_edit_the_menu(): void
    {
        $dish = Dish::first();
        $this->actingAs($this->staff);

        $this->patchJson("/api/admin/dishes/{$dish->id}/availability", ['is_available' => false])->assertOk();
        $this->getJson('/api/menu')->assertJsonPath('data.0.dishes.0.is_available', false);
        $this->putJson("/api/admin/dishes/{$dish->id}", ['category_id' => $dish->category_id, 'name' => ['fr' => 'X'], 'price' => 1000])->assertForbidden();
        $this->postJson('/api/admin/zones', ['name' => 'X', 'fee' => 0, 'min_order' => 0, 'eta_minutes' => 30])->assertForbidden();
    }

    public function test_manager_edits_a_dish(): void
    {
        $dish = Dish::first();
        $this->actingAs($this->manager)->putJson("/api/admin/dishes/{$dish->id}", [
            'category_id' => $dish->category_id, 'name' => ['fr' => 'Salade du jour', 'en' => 'Salad of the day'],
            'price' => 5000, 'tags' => ['vegetarian', 'unknown'],
        ])->assertUnprocessable()->assertJsonValidationErrors('tags.1');

        $this->putJson("/api/admin/dishes/{$dish->id}", [
            'category_id' => $dish->category_id, 'name' => ['fr' => 'Salade du jour', 'en' => 'Salad of the day'], 'price' => 5000, 'tags' => ['vegetarian'],
        ])->assertOk();
        $this->getJson('/api/menu', ['X-Locale' => 'en'])->assertJsonPath('data.0.dishes.0.name', 'Salad of the day');
    }

    public function test_demo_login_and_reset(): void
    {
        Order::query()->delete();
        \Illuminate\Support\Facades\Cache::forget('demo:last_reset');

        $this->postJson('/api/login', ['email' => config('demo.email'), 'password' => config('demo.password')])->assertOk()->assertJsonPath('user.is_demo', true);
        $this->assertGreaterThan(20, Order::count());
    }
}
