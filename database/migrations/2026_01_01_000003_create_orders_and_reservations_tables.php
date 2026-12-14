<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30);
            $table->unsignedTinyInteger('party_size');
            $table->date('date');
            $table->string('time', 5);                 // HH:MM
            $table->string('occasion', 20)->nullable(); // birthday, anniversary, business, other
            $table->text('notes')->nullable();
            $table->string('status', 20)->default('pending_payment');
            $table->unsignedInteger('deposit');        // XOF
            $table->string('table_label', 20)->nullable();
            $table->string('locale', 2)->default('fr');
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();

            $table->index(['date', 'status']);
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->string('type', 10);                // delivery, pickup
            $table->string('status', 20)->default('pending_payment');
            $table->string('payment_method', 20);      // mobile_money, paypal, cash
            $table->string('customer_name');
            $table->string('customer_phone', 30);
            $table->string('customer_email')->nullable();
            $table->foreignId('delivery_zone_id')->nullable()->constrained()->nullOnDelete();
            $table->string('address')->nullable();
            $table->string('address_notes')->nullable();
            $table->timestamp('scheduled_for')->nullable(); // null = as soon as possible
            $table->text('notes')->nullable();
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_fee')->default(0);
            $table->unsignedInteger('total');
            $table->string('locale', 2)->default('fr');
            $table->timestamp('placed_at')->nullable();      // when confirmed (paid, or cash accepted)
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'placed_at']);
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('dish_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');                   // snapshot at order time
            $table->unsignedInteger('unit_price');
            $table->unsignedSmallInteger('quantity');
            $table->string('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->morphs('payable');                 // order or reservation
            $table->string('provider', 20);            // fedapay, paypal, demo
            $table->string('provider_ref')->nullable();
            $table->unsignedInteger('amount');         // XOF
            $table->decimal('charged_amount', 12, 2);  // in charged_currency
            $table->string('charged_currency', 3);
            $table->string('status', 20)->default('pending'); // pending, approved, declined, cancelled
            $table->string('checkout_url', 1000)->nullable();
            $table->json('meta')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('reservations');
    }
};
