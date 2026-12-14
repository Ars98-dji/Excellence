<?php

namespace App\Models\Concerns;

/**
 * Stores user-facing text as {"fr": "...", "en": "..."} JSON.
 * French is the source language; English falls back to French when missing.
 */
trait HasTranslations
{
    public function translate(string $attribute, ?string $locale = null): ?string
    {
        $values = $this->{$attribute} ?? [];
        $locale ??= app()->getLocale();

        return $values[$locale] ?? $values['fr'] ?? (reset($values) ?: null);
    }
}
