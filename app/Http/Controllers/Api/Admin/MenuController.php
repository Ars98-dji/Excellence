<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DishResource;
use App\Models\Category;
use App\Models\Dish;
use App\Support\ImageStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class MenuController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => Category::with('dishes')->orderBy('position')->get()->map(fn (Category $c) => [
            'id' => $c->id,
            'name' => $c->translate('name'),
            'dishes' => DishResource::collection($c->dishes),
        ])]);
    }

    public function store(Request $request): JsonResponse
    {
        $dish = Dish::create($this->validated($request) + ['position' => 999]);

        return response()->json(['data' => new DishResource($dish)], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $dish = Dish::findOrFail($id);
        $dish->update($this->validated($request));

        return response()->json(['data' => new DishResource($dish)]);
    }

    /** Quick toggles used during service: sold out, or dine-in only. */
    public function availability(Request $request, int $id): JsonResponse
    {
        $dish = Dish::findOrFail($id);
        $dish->update($request->validate([
            'is_available' => ['sometimes', 'boolean'],
            'is_orderable' => ['sometimes', 'boolean'],
        ]));

        return response()->json(['data' => new DishResource($dish)]);
    }

    public function image(Request $request, int $id): JsonResponse
    {
        $dish = Dish::findOrFail($id);
        $request->validate(['image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:6144']]);

        if ($dish->image && ! Str::startsWith($dish->image, 'unsplash:')) {
            ImageStore::delete($dish->image);
        }
        $dish->update(['image' => ImageStore::store($request->file('image'), 'dishes')]);

        return response()->json(['data' => new DishResource($dish)]);
    }

    public function destroy(int $id): JsonResponse
    {
        Dish::findOrFail($id)->delete();

        return response()->json(null, 204);
    }

    private function validated(Request $request): array
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name.fr' => ['required', 'string', 'max:120'],
            'name.en' => ['nullable', 'string', 'max:120'],
            'description.fr' => ['nullable', 'string', 'max:400'],
            'description.en' => ['nullable', 'string', 'max:400'],
            'price' => ['required', 'integer', 'min:100', 'max:1000000'],
            'tags' => ['nullable', 'array'],
            'tags.*' => [Rule::in(Dish::TAGS)],
            'is_available' => ['boolean'],
            'is_orderable' => ['boolean'],
        ]);
        $data['name'] = array_filter($data['name']);
        $data['description'] = array_filter($data['description'] ?? []) ?: null;
        $data['tags'] = array_values(array_unique($data['tags'] ?? []));

        return $data;
    }
}
