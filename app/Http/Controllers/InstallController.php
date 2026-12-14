<?php

namespace App\Http\Controllers;

use Database\Seeders\DemoSeeder;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

/**
 * One-time installer for shared hosting without SSH (InfinityFree, etc.).
 *
 * Visit /install?token=<INSTALL_TOKEN> once: it runs the migrations and loads the
 * demo data, then locks itself. Remove INSTALL_TOKEN from .env afterwards.
 */
class InstallController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $token = (string) config('app.install_token');
        $lock = storage_path('app/installed.lock');

        if ($token === '' || ! hash_equals($token, (string) $request->query('token'))) {
            abort(404);
        }
        if (File::exists($lock) && ! $request->boolean('force')) {
            return response('Already installed. Add &force=1 to reinstall (this erases all data).', 409);
        }

        Artisan::call('migrate:fresh', ['--force' => true]);
        (new DemoSeeder)->run();
        Cache::forever('demo:last_reset', now());
        File::ensureDirectoryExists(public_path('uploads'));
        File::put($lock, now()->toIso8601String());

        return response("Installed.\n\n".Artisan::output()."\nNow remove INSTALL_TOKEN from .env.", 200, ['Content-Type' => 'text/plain']);
    }
}
