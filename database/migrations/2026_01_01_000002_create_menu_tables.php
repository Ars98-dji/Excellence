<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 40)->unique();
            $table->json('name');
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('dishes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->json('name');
            $table->json('description')->nullable();
            $table->unsignedInteger('price');          // XOF
            $table->string('image')->nullable();
            $table->json('tags')->nullable();          // signature, vegetarian, spicy, gluten_free, new
            $table->boolean('is_available')->default(true);  // false = sold out today
            $table->boolean('is_orderable')->default(true);  // false = dine-in only
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('delivery_zones', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80);
            $table->unsignedInteger('fee');            // XOF
            $table->unsignedInteger('min_order')->default(0);
            $table->unsignedSmallInteger('eta_minutes')->default(45);
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_zones');
        Schema::dropIfExists('dishes');
        Schema::dropIfExists('categories');
    }
};
