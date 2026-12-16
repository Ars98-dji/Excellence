<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;

/** sitemap.xml for search engines: the public pages. */
class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $urls = collect(['/', '/menu', '/reserve'])
            ->map(fn (string $path) => ['loc' => url($path), 'lastmod' => null]);

        // Built here rather than in a Blade view: hosts with short_open_tag on parse "<?xml" as PHP.
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";
        foreach ($urls as $url) {
            $xml .= '  <url><loc>'.e($url['loc']).'</loc>'.($url['lastmod'] ? '<lastmod>'.$url['lastmod'].'</lastmod>' : '').'</url>'."\n";
        }

        return response($xml.'</urlset>'."\n", 200, ['Content-Type' => 'application/xml']);
    }
}
