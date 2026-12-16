<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    public function test_sitemap_lists_public_pages(): void
    {
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('<loc>'.url('/').'</loc>', false);
    }

    public function test_robots_points_to_sitemap_and_hides_private_areas(): void
    {
        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee('Disallow: /dashboard')
            ->assertSee('Sitemap: '.url('sitemap.xml'));
    }

    public function test_pages_credit_the_author(): void
    {
        $this->get('/')->assertOk()->assertSee('"name":"Arsène Djivoedo"', false);
    }
}
