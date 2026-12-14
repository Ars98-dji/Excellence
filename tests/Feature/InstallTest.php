<?php

namespace Tests\Feature;

use App\Models\Dish;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class InstallTest extends TestCase
{
    use DatabaseMigrations;

    protected function tearDown(): void
    {
        File::delete(storage_path('app/installed.lock'));
        parent::tearDown();
    }

    public function test_installer_is_hidden_without_a_valid_token(): void
    {
        config(['app.install_token' => '']);
        $this->get('/install?token=')->assertNotFound();
        config(['app.install_token' => 'secret-token']);
        $this->get('/install?token=guess')->assertNotFound();
    }

    public function test_installer_runs_once(): void
    {
        config(['app.install_token' => 'secret-token']);
        $this->get('/install?token=secret-token')->assertOk()->assertSee('Installed.');
        $this->assertGreaterThan(0, Dish::count());
        $this->get('/install?token=secret-token')->assertStatus(409);
    }
}
