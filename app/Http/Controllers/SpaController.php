<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;

/** Serves the React app with localized meta tags for link previews. */
class SpaController extends Controller
{
    public function __invoke(): View
    {
        return view('app', ['meta' => [
            'title' => __('app.meta_title'),
            'description' => __('app.meta_description'),
            'image' => asset('images/og-cover.jpg'),
        ]]);
    }
}
