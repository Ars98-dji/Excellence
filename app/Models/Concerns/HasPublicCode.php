<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/**
 * Gives a record a short, unguessable code (e.g. "R-7KQ2M9XA") used in customer-facing
 * links, so tracking pages never expose sequential ids.
 */
trait HasPublicCode
{
    public static function bootHasPublicCode(): void
    {
        static::creating(function ($model) {
            if (! $model->code) {
                do {
                    $code = static::CODE_PREFIX.'-'.Str::upper(Str::random(8));
                    $code = strtr($code, ['0' => 'X', 'O' => 'Y', 'I' => 'Z', 'L' => 'W', '1' => 'Q']);
                } while (static::where('code', $code)->exists());
                $model->code = $code;
            }
        });
    }

    public function getRouteKeyName(): string
    {
        return 'code';
    }
}
