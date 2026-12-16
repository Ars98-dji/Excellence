<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class AuthSecurityTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'Admin-secret-2026';

    protected function setUp(): void
    {
        parent::setUp();
        config(['admin.email' => 'owner@example.com', 'admin.password' => self::PASSWORD]);
        $this->seed(DemoSeeder::class);
    }

    public function test_only_the_private_admin_can_sign_in(): void
    {
        $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => self::PASSWORD])->assertOk();
        $this->postJson('/api/logout')->assertNoContent();

        // The former public demo credentials no longer open anything.
        foreach (['demo@luxe-agency.com', 'demo@lexcellence-restaurant.com'] as $email) {
            $this->postJson('/api/login', ['email' => $email, 'password' => 'demo2026'])->assertUnprocessable();
        }
    }


    public function test_account_locks_after_repeated_failures(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => 'wrong-'.$i])->assertUnprocessable();
        }

        // Even the right password is refused while locked.
        $this->postJson('/api/login', ['email' => 'owner@example.com', 'password' => self::PASSWORD])
            ->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->getJson('/api/session')->assertJsonPath('user', null);
    }

    public function test_forgot_password_does_not_reveal_accounts(): void
    {
        Notification::fake();

        $known = $this->postJson('/api/forgot-password', ['email' => 'owner@example.com'])->assertOk()->json('message');
        $unknown = $this->postJson('/api/forgot-password', ['email' => 'nobody@example.com'])->assertOk()->json('message');

        $this->assertSame($known, $unknown);
        Notification::assertSentTo(User::where('email', 'owner@example.com')->first(), ResetPassword::class,
            fn (ResetPassword $n, $channels, $user) => str_contains($n->toMail($user)->actionUrl, '/reset-password?token='));
        Notification::assertCount(1);
    }

    public function test_reset_link_sets_a_new_password_once(): void
    {
        $user = User::where('email', 'owner@example.com')->first();
        $token = Password::broker()->createToken($user);

        $this->postJson('/api/reset-password', ['token' => $token, 'email' => $user->email, 'password' => 'short', 'password_confirmation' => 'short'])
            ->assertUnprocessable()->assertJsonValidationErrors('password');

        $this->postJson('/api/reset-password', ['token' => $token, 'email' => $user->email, 'password' => 'New-password-42', 'password_confirmation' => 'New-password-42'])
            ->assertOk();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'New-password-42'])->assertOk();
        $this->postJson('/api/logout');

        // The same link cannot be used twice.
        $this->postJson('/api/reset-password', ['token' => $token, 'email' => $user->email, 'password' => 'Another-pass-43', 'password_confirmation' => 'Another-pass-43'])
            ->assertUnprocessable()->assertJsonValidationErrors('email');
    }
}
