<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryZone extends Model
{
    protected $fillable = ['name', 'fee', 'min_order', 'eta_minutes', 'is_active', 'position'];

    protected function casts(): array
    {
        return [
            'fee' => 'integer',
            'min_order' => 'integer',
            'eta_minutes' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
