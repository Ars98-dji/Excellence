<?php

// Back-office owner account, created by the installer. It is never shown on the site:
// set ADMIN_EMAIL and ADMIN_PASSWORD in .env. Without a password, a random one is
// generated and the owner sets their own through "Forgot password".
return [
    'email' => env('ADMIN_EMAIL', 'admin@'.(parse_url((string) env('APP_URL', 'http://localhost'), PHP_URL_HOST) ?: 'localhost')),
    'password' => env('ADMIN_PASSWORD'),

    // Failed sign-ins allowed per e-mail and IP before a 15-minute lock.
    'max_attempts' => 5,
    'lock_minutes' => 15,
];
