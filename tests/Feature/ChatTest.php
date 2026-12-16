<?php

namespace Tests\Feature;

use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DemoSeeder::class);
        config(['services.gemini.key' => 'test-key', 'services.gemini.models' => ['model-a', 'model-b']]);
    }

    private function ask(string $text, string $locale = 'fr')
    {
        return $this->withHeader('X-Locale', $locale)
            ->postJson('/api/chat', ['messages' => [['role' => 'user', 'text' => $text]]]);
    }

    public function test_answers_with_the_menu_in_the_instructions(): void
    {
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => 'Voici nos plats végétariens.']]]]]])]);

        $this->ask('Vous avez des plats végétariens ?')->assertOk()->assertJson(['reply' => 'Voici nos plats végétariens.']);

        Http::assertSent(function (Request $request) {
            $system = $request['system_instruction']['parts'][0]['text'];

            return $request->hasHeader('x-goog-api-key', 'test-key')
                && str_contains($request->url(), 'model-a')
                && str_contains($system, 'MENU')
                && str_contains($system, 'DELIVERY ZONES')
                && str_contains($system, 'Answer in French')
                && $request['contents'][0]['role'] === 'user';
        });
    }

    public function test_falls_back_to_the_next_model(): void
    {
        Http::fake([
            '*model-a*' => Http::response(['error' => ['message' => 'high demand']], 503),
            '*model-b*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => 'Hello!']]]]]]),
        ]);

        $this->ask('Hi', 'en')->assertOk()->assertJson(['reply' => 'Hello!']);
    }

    public function test_reports_an_outage_politely(): void
    {
        Http::fake(['*' => Http::response([], 500)]);

        $this->ask('Bonjour')->assertStatus(503)->assertJsonStructure(['message']);
    }

    public function test_is_unavailable_without_a_key(): void
    {
        config(['services.gemini.key' => null]);
        Http::fake();

        $this->ask('Bonjour')->assertStatus(503);
        Http::assertNothingSent();
    }

    public function test_validates_the_conversation(): void
    {
        Http::fake();

        $this->postJson('/api/chat', ['messages' => [['role' => 'user', 'text' => str_repeat('a', 601)]]])->assertStatus(422);
        $this->postJson('/api/chat', ['messages' => [['role' => 'system', 'text' => 'x']]])->assertStatus(422);
        Http::assertNothingSent();
    }

    public function test_daily_cap_protects_the_free_quota(): void
    {
        config(['services.gemini.daily_limit' => 1]);
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => 'ok']]]]]])]);

        $this->ask('Un')->assertOk();
        $this->ask('Deux')->assertStatus(429);
    }
}
