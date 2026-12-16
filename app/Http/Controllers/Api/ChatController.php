<?php

namespace App\Http\Controllers\Api;

use App\Assistant\RestaurantAssistant;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Throwable;

class ChatController extends Controller
{
    public function __invoke(Request $request, RestaurantAssistant $assistant): JsonResponse
    {
        $data = $request->validate([
            'messages' => ['required', 'array', 'min:1', 'max:12'],
            'messages.*.role' => ['required', 'in:user,assistant'],
            'messages.*.text' => ['required', 'string', 'max:600'],
        ]);

        if (! RestaurantAssistant::isConfigured()) {
            return response()->json(['message' => __('app.chat_unavailable')], 503);
        }

        // Site-wide daily cap, so the free quota cannot be drained by one visitor.
        $key = 'chat:day:'.now()->toDateString();
        Cache::add($key, 0, now()->endOfDay());
        if (Cache::increment($key) > (int) config('services.gemini.daily_limit')) {
            return response()->json(['message' => __('app.chat_busy')], 429);
        }

        $messages = array_values($data['messages']);
        if (end($messages)['role'] !== 'user') {
            return response()->json(['message' => __('app.chat_unavailable')], 422);
        }

        try {
            $reply = $assistant->reply($messages, app()->getLocale());
        } catch (Throwable $e) {
            report($e);

            return response()->json(['message' => __('app.chat_unavailable')], 503);
        }

        return response()->json(['reply' => $reply]);
    }
}
