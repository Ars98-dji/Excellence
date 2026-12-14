<?php

return [
    'email' => env('DEMO_EMAIL', 'demo@lexcellence-restaurant.com'),
    'password' => env('DEMO_PASSWORD', 'demo2026'),
    'reset_after_hours' => (int) env('DEMO_RESET_AFTER_HOURS', 24),
];
