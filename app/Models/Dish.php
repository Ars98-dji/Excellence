<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Dish extends Model
{
    use HasTranslations, SoftDeletes;

    public const TAGS = ['signature', 'vegetarian', 'spicy', 'gluten_free', 'new'];

    protected $fillable = [
        'category_id', 'name', 'description', 'price', 'image', 'tags',
        'is_available', 'is_orderable', 'position',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'description' => 'array',
            'tags' => 'array',
            'price' => 'integer',
            'is_available' => 'boolean',
            'is_orderable' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** Dishes a customer can add to a delivery or pickup order right now. */
    public function scopeOrderable(Builder $query): void
    {
        $query->where('is_available', true)->where('is_orderable', true);
    }

    public function imageUrl(int $width = 800): ?string
    {
        if (! $this->image) {
            return null;
        }
        if (Str::startsWith($this->image, 'unsplash:')) {
            $id = Str::after($this->image, 'unsplash:');

            return "https://images.unsplash.com/photo-{$id}?auto=format&fit=crop&w={$width}&q=75";
        }

        return asset($this->image);
    }
}
