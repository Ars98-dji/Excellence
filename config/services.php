<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Mobile Money (MTN, Moov) and cards in West Africa. https://docs.fedapay.com
    'fedapay' => [
        'secret_key' => env('FEDAPAY_SECRET_KEY'),
        'environment' => env('FEDAPAY_ENVIRONMENT', 'sandbox'),
    ],

    // https://developer.paypal.com/docs/api/orders/v2/
    'paypal' => [
        'client_id' => env('PAYPAL_CLIENT_ID'),
        'secret' => env('PAYPAL_SECRET'),
        'mode' => env('PAYPAL_MODE', 'sandbox'),
    ],

    // Website assistant (free tier of the Gemini API). https://ai.google.dev/gemini-api/docs
    'gemini' => [
        'key' => env('GEMINI_API_KEY'),
        'models' => array_filter(explode(',', env('GEMINI_MODELS', 'gemini-3.1-flash-lite,gemini-flash-lite-latest'))),
        'daily_limit' => (int) env('CHAT_DAILY_LIMIT', 400),
    ],

    // Transactional e-mail (free plan: 300 e-mails a day). https://app.brevo.com/settings/keys/api
    'brevo' => [
        'key' => env('BREVO_API_KEY'),
    ],

];
