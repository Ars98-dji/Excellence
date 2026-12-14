<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Dish */
class DishResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $admin = $request->is('api/admin/*');

        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'name' => $admin ? $this->name : $this->translate('name'),
            'description' => $admin ? ($this->description ?? ['fr' => '', 'en' => '']) : $this->translate('description'),
            'price' => $this->price,
            'image' => $this->imageUrl(900),
            'image_small' => $this->imageUrl(320),
            'tags' => $this->tags ?? [],
            'is_available' => $this->is_available,
            'is_orderable' => $this->is_orderable,
        ];
    }
}
