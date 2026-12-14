<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\DeliveryZone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ZoneController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => DeliveryZone::orderBy('position')->orderBy('id')->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(['data' => DeliveryZone::create($this->validated($request) + ['position' => 999])], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $zone = DeliveryZone::findOrFail($id);
        $zone->update($this->validated($request));

        return response()->json(['data' => $zone]);
    }

    public function destroy(int $id): JsonResponse
    {
        // Past orders keep their address; the zone link is simply cleared.
        DeliveryZone::findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'fee' => ['required', 'integer', 'min:0', 'max:100000'],
            'min_order' => ['required', 'integer', 'min:0', 'max:1000000'],
            'eta_minutes' => ['required', 'integer', 'between:10,180'],
            'is_active' => ['boolean'],
        ]);
    }
}
