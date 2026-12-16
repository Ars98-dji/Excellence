<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\DeliveryZone;
use App\Models\Dish;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Reservation;
use App\Models\User;
use App\Support\Schedule;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Demo content for the public showcase. Dates are relative to "now" so the
 * back office always shows a realistic day. Names and orders are fictional.
 */
class DemoSeeder extends Seeder
{
    private const CUSTOMERS = [
        ['Akim Houngbo', '+229 01 97 45 12 30'], ['Mariam Sanni', '+229 01 96 22 81 04'],
        ['Ulrich Dossou', '+229 01 66 10 42 77'], ['Florence Agossou', '+229 01 95 31 08 66'],
        ['Kevin Ahouansou', '+229 01 61 77 20 15'], ['Nadège Zinsou', '+229 01 97 08 53 49'],
        ['Sèna Kpadonou', '+229 01 94 63 27 10'], ['Rachidatou Bello', '+229 01 90 14 66 38'],
        ['Yann Gbaguidi', '+229 01 67 52 90 21'], ['Esther Ahyi', '+229 01 96 40 75 83'],
        ['Hermann Tossou', '+229 01 62 38 14 92'], ['Carine Adjovi', '+229 01 97 81 26 54'],
        ['Patrick Hounkpè', '+229 01 91 05 47 63'], ['Aminath Lawani', '+229 01 69 24 83 17'],
        ['Thomas Leroy', '+33 6 12 45 78 90'], ['Grace Mensah', '+228 90 12 34 56'],
    ];

    private const ADDRESSES = [
        'Rue 12.143, villa 24', 'Carré 1087, maison Adjovi', 'Immeuble Les Cocotiers, 3e étage',
        'Rue des Cheminots, portail bleu', 'Lot 452, face pharmacie', 'Résidence Bénin Marina, app. 12',
    ];

    public function run(): void
    {
        mt_srand(2026);

        User::updateOrCreate(['email' => config('admin.email')], [
            'name' => 'Gérant',
            'password' => config('admin.password') ?: Str::random(40),
            'role' => User::ROLE_ADMIN,
        ]);

        $dishes = $this->menu();
        $zones = $this->zones();
        $this->orders($dishes, $zones);
        $this->reservations();
    }

    /** @return \Illuminate\Support\Collection<int, Dish> orderable dishes */
    private function menu()
    {
        $menu = [
            ['starters', ['fr' => 'Entrées', 'en' => 'Starters'], [
                ['Salade de mangue verte, oignon rouge et cacahuètes grillées', 'Green mango salad, red onion and roasted peanuts', 'Mangue acidulée, coriandre, vinaigrette citron vert et piment doux.', 'Tangy mango, coriander, lime and mild chilli dressing.', 4500, '1540189549336-e6e99c3679fe', ['vegetarian', 'gluten_free']],
                ['Boulettes de bœuf, sauce tomate pimentée', 'Beef meatballs, spicy tomato sauce', 'Bœuf haché aux épices du marché de Dantokpa, roquette.', 'Minced beef with spices from Dantokpa market, rocket.', 5000, '1529042410759-befb1204b468', ['spicy']],
                ['Accras de crevettes, sauce créole', 'Shrimp fritters, creole sauce', 'Beignets légers aux crevettes, servis bien chauds.', 'Light shrimp fritters, served piping hot.', 5500, '1606491956689-2ea866880c84', ['signature']],
            ]],
            ['mains', ['fr' => 'Plats', 'en' => 'Mains'], [
                ['Filet de capitaine, sauce coco-gingembre', 'Nile perch fillet, coconut and ginger sauce', 'Poisson du jour, sauce onctueuse au lait de coco, riz parfumé.', 'Catch of the day, creamy coconut sauce, fragrant rice.', 11000, '1574484284002-952d92456975', ['signature', 'gluten_free']],
                ['Poulet bicyclette rôti aux herbes, attiéké', 'Herb-roasted free-range chicken, attiéké', 'Poulet fermier local mariné 24 h, attiéké et sauce moyo.', 'Local free-range chicken marinated for 24 h, attiéké and moyo sauce.', 9500, '1598103442097-8b74394b95c6', ['signature']],
                ['Pavé de saumon grillé, légumes croquants', 'Grilled salmon, crunchy vegetables', 'Cuisson à l\'unilatéral, légumes de saison, citron vert.', 'Seared on one side, seasonal vegetables, lime.', 12500, '1519708227418-c8fd9a32b7a2', ['gluten_free']],
                ['Gambas sautées, riz parfumé et sauce créole', 'Sautéed king prawns, fragrant rice, creole sauce', 'Gambas de Grand-Popo, ail, piment et herbes fraîches.', 'King prawns from Grand-Popo, garlic, chilli and fresh herbs.', 13500, '1559847844-5315695dadae', ['spicy']],
                ['Entrecôte grillée, frites maison, sauce au poivre', 'Grilled rib-eye, homemade fries, pepper sauce', '300 g, cuisson au choix.', '300 g, cooked to your liking.', 15000, '1600891964092-4316c288032e', []],
                ['Curry de légumes au lait de coco', 'Vegetable and coconut curry', 'Légumes du marché, pois chiches, riz basmati.', 'Market vegetables, chickpeas, basmati rice.', 7500, '1585937421612-70a008356fbe', ['vegetarian', 'gluten_free']],
                ['Bowl du marché', 'Market bowl', 'Avocat, tomates, pois chiches, légumes rôtis, graines.', 'Avocado, tomatoes, chickpeas, roasted vegetables, seeds.', 7000, '1512621776951-a57141f2eefd', ['vegetarian', 'gluten_free', 'new']],
            ]],
            ['grill', ['fr' => 'Grillades', 'en' => 'From the grill'], [
                ['Grillade mixte : bœuf, poulet et agneau', 'Mixed grill: beef, chicken and lamb', 'Brochettes au feu de bois, alloco et sauce pimentée.', 'Wood-fired skewers, fried plantain and chilli sauce.', 14000, '1555939594-58d7cb561ad1', ['new']],
                ['Travers de porc laqués miel et piment', 'Honey and chilli glazed pork ribs', 'Cuits lentement 6 h, tomates fraîches.', 'Slow-cooked for 6 hours, fresh tomatoes.', 10500, '1544025162-d76694265947', ['spicy']],
            ]],
            ['desserts', ['fr' => 'Desserts', 'en' => 'Desserts'], [
                ['Entremets framboise et vanille', 'Raspberry and vanilla layer cake', 'Biscuit moelleux, crème vanille de Madagascar.', 'Soft sponge, Madagascar vanilla cream.', 4500, '1565958011703-44f9829ba187', ['signature']],
                ['Panna cotta à la fraise', 'Strawberry panna cotta', 'Crème cuite, coulis de fraises fraîches.', 'Set cream, fresh strawberry coulis.', 3500, '1488477181946-6428a0291777', ['gluten_free']],
                ['Coupe chocolat et biscuit croquant', 'Chocolate sundae with crunchy biscuit', 'Glace chocolat, chantilly, biscuit émietté.', 'Chocolate ice cream, whipped cream, crumbled biscuit.', 4000, '1563805042-7684c019e1cb', [], false],
            ]],
            ['drinks', ['fr' => 'Boissons', 'en' => 'Drinks'], [
                ['Citronnade gingembre et menthe', 'Ginger and mint lemonade', 'Maison, peu sucrée.', 'Homemade, lightly sweetened.', 2500, '1546171753-97d7676e4602', ['signature', 'vegetarian']],
                ['Jus d\'orange pressé', 'Freshly squeezed orange juice', 'Oranges du jour.', 'Oranges of the day.', 2500, '1600271886742-f049cd451bba', ['vegetarian']],
                ['Cocktail L\'Excellence', 'L\'Excellence cocktail', 'Rhum ambré, orange, gingembre. Servi au restaurant uniquement.', 'Aged rum, orange, ginger. Served at the restaurant only.', 6000, '1470337458703-46ad1756a187', [], true, false],
                ['Verre de vin rouge', 'Glass of red wine', 'Sélection du sommelier. Servi au restaurant uniquement.', 'Sommelier\'s selection. Served at the restaurant only.', 5000, '1510812431401-41d2bd2722f3', [], true, false],
            ]],
        ];

        foreach ($menu as $c => [$slug, $name, $items]) {
            $category = Category::create(['slug' => $slug, 'name' => $name, 'position' => $c]);
            foreach ($items as $i => $item) {
                [$fr, $en, $dfr, $den, $price, $img, $tags] = $item;
                Dish::create([
                    'category_id' => $category->id,
                    'name' => ['fr' => $fr, 'en' => $en],
                    'description' => ['fr' => $dfr, 'en' => $den],
                    'price' => $price,
                    'image' => 'unsplash:'.$img,
                    'tags' => $tags,
                    'is_available' => $item[7] ?? true,
                    'is_orderable' => $item[8] ?? true,
                    'position' => $i,
                ]);
            }
        }

        return Dish::orderable()->get();
    }

    private function zones()
    {
        $zones = [
            ['Haie Vive · Cadjèhoun', 1000, 5000, 30], ['Ganhi · Centre-ville', 1500, 7500, 35],
            ['Fidjrossè · Akogbato', 1500, 7500, 40], ['Gbégamey · Zogbo', 1500, 7500, 40],
            ['Akpakpa', 2000, 10000, 50], ['Abomey-Calavi', 3000, 15000, 60],
        ];
        foreach ($zones as $i => [$name, $fee, $min, $eta]) {
            DeliveryZone::create(['name' => $name, 'fee' => $fee, 'min_order' => $min, 'eta_minutes' => $eta, 'position' => $i]);
        }

        return DeliveryZone::all();
    }

    private function orders($dishes, $zones): void
    {
        $now = CarbonImmutable::now();
        $mains = $dishes->filter(fn ($d) => in_array($d->category->slug, ['mains', 'grill']))->values();
        $sides = $dishes->filter(fn ($d) => in_array($d->category->slug, ['starters', 'desserts', 'drinks']))->values();

        // Past 13 days: finished orders, busier on weekends.
        for ($d = 13; $d >= 1; $d--) {
            $day = $now->startOfDay()->subDays($d);
            if (! Schedule::isOpenOn($day)) {
                continue;
            }
            $count = $day->isWeekend() ? mt_rand(9, 13) : mt_rand(4, 8);
            for ($n = 0; $n < $count; $n++) {
                $slots = Schedule::slots($day);
                $at = $day->setTimeFromTimeString($slots[array_rand($slots)])->addMinutes(mt_rand(-25, 10));
                $status = mt_rand(1, 100) <= 6 ? Order::STATUS_CANCELLED : Order::STATUS_COMPLETED;
                $this->order($mains, $sides, $zones, $at, $status);
            }
        }

        // Today: some done, the rest spread across the kitchen board.
        foreach ([[170, 'completed'], [150, 'completed'], [130, 'completed'], [95, 'completed'],
            [40, 'out_for_delivery'], [32, 'ready'], [24, 'preparing'], [18, 'preparing'], [9, 'received'], [4, 'received']] as [$ago, $status]) {
            $type = $status === 'out_for_delivery' ? Order::TYPE_DELIVERY : ($status === 'ready' ? Order::TYPE_PICKUP : null);
            $this->order($mains, $sides, $zones, $now->subMinutes($ago), $status, $type);
        }

        // An abandoned online payment, to show the expiry rule.
        $this->order($mains, $sides, $zones, $now->subMinutes(55), Order::STATUS_EXPIRED);
    }

    private function order($mains, $sides, $zones, CarbonImmutable $at, string $status, ?string $type = null): void
    {
        [$name, $phone] = self::CUSTOMERS[array_rand(self::CUSTOMERS)];
        $type ??= mt_rand(1, 100) <= 65 ? Order::TYPE_DELIVERY : Order::TYPE_PICKUP;
        $zone = $type === Order::TYPE_DELIVERY ? $zones->random() : null;
        $method = ['mobile_money', 'mobile_money', 'mobile_money', 'paypal', 'cash'][mt_rand(0, 4)];

        $lines = collect([$mains->random()])
            ->merge(mt_rand(0, 1) ? [$mains->random()] : [])
            ->merge($sides->random(mt_rand(1, 3)))
            ->unique('id');

        $subtotal = 0;
        $items = $lines->map(function (Dish $dish) use (&$subtotal) {
            $qty = mt_rand(1, 100) <= 75 ? 1 : 2;
            $subtotal += $dish->price * $qty;

            return ['dish_id' => $dish->id, 'name' => $dish->translate('name', 'fr'), 'unit_price' => $dish->price, 'quantity' => $qty];
        });
        if ($zone && $subtotal < $zone->min_order) {
            $extra = $mains->random();
            $items->push(['dish_id' => $extra->id, 'name' => $extra->translate('name', 'fr'), 'unit_price' => $extra->price, 'quantity' => 1]);
            $subtotal += $extra->price;
        }
        $fee = $zone?->fee ?? 0;
        $placed = $status !== Order::STATUS_EXPIRED;

        $order = Order::create([
            'type' => $type,
            'status' => $status,
            'payment_method' => $status === Order::STATUS_EXPIRED ? 'mobile_money' : $method,
            'customer_name' => $name,
            'customer_phone' => $phone,
            'delivery_zone_id' => $zone?->id,
            'address' => $zone ? self::ADDRESSES[array_rand(self::ADDRESSES)] : null,
            'subtotal' => $subtotal,
            'delivery_fee' => $fee,
            'total' => $subtotal + $fee,
            'locale' => mt_rand(1, 100) <= 80 ? 'fr' : 'en',
            'placed_at' => $placed ? $at : null,
            'completed_at' => $status === Order::STATUS_COMPLETED ? $at->addMinutes($zone ? $zone->eta_minutes + 15 : 25) : null,
            'notes' => mt_rand(1, 100) <= 15 ? 'Sans piment pour un des plats, svp.' : null,
        ]);
        $order->forceFill(['created_at' => $at, 'updated_at' => $at])->save();
        $order->items()->createMany($items->all());

        if ($order->payment_method !== 'cash') {
            $paid = $placed;
            $order->payments()->create([
                'provider' => 'demo',
                'provider_ref' => 'demo_seed_'.$order->id,
                'amount' => $order->total,
                'charged_amount' => $order->payment_method === 'paypal' ? round($order->total / config('restaurant.xof_per_eur'), 2) : $order->total,
                'charged_currency' => $order->payment_method === 'paypal' ? 'EUR' : 'XOF',
                'status' => $paid ? Payment::APPROVED : Payment::CANCELLED,
                'paid_at' => $paid ? $at : null,
                'meta' => ['channel' => $order->payment_method],
            ]);
        }
    }

    private function reservations(): void
    {
        $now = CarbonImmutable::now();
        $occasions = [null, null, null, 'birthday', 'anniversary', 'business'];

        for ($d = -6; $d <= 6; $d++) {
            $day = $now->startOfDay()->addDays($d);
            if (! Schedule::isOpenOn($day)) {
                continue;
            }
            $slots = Schedule::slots($day);
            $count = $d === 0 ? 9 : ($d > 0 ? mt_rand(3, 7) : mt_rand(5, 9));

            for ($n = 0; $n < $count; $n++) {
                [$name, $phone] = self::CUSTOMERS[array_rand(self::CUSTOMERS)];
                $time = $slots[array_rand($slots)];
                $at = $day->setTimeFromTimeString($time);
                $party = [2, 2, 2, 3, 4, 4, 5, 6, 8][mt_rand(0, 8)];

                $status = match (true) {
                    $at->isFuture() => Reservation::STATUS_CONFIRMED,
                    $at->diffInMinutes($now) < 120 => Reservation::STATUS_SEATED,
                    mt_rand(1, 100) <= 7 => Reservation::STATUS_NO_SHOW,
                    default => Reservation::STATUS_COMPLETED,
                };

                $reservation = Reservation::create([
                    'name' => $name,
                    'email' => strtolower(str_replace([' ', 'è', 'é'], ['.', 'e', 'e'], $name)).'@example.com',
                    'phone' => $phone,
                    'party_size' => $party,
                    'date' => $day->toDateString(),
                    'time' => $time,
                    'occasion' => $occasions[array_rand($occasions)],
                    'notes' => mt_rand(1, 100) <= 20 ? 'Table en terrasse si possible.' : null,
                    'status' => $status,
                    'deposit' => $party * config('restaurant.deposit_per_guest'),
                    'table_label' => $status === Reservation::STATUS_SEATED ? 'T'.mt_rand(1, 14) : null,
                    'locale' => 'fr',
                    'confirmed_at' => $at->subDays(2),
                ]);
                $reservation->payments()->create([
                    'provider' => 'demo', 'provider_ref' => 'demo_seed_r'.$reservation->id,
                    'amount' => $reservation->deposit, 'charged_amount' => $reservation->deposit, 'charged_currency' => 'XOF',
                    'status' => Payment::APPROVED, 'paid_at' => $at->subDays(2), 'meta' => ['channel' => 'mobile_money'],
                ]);
            }
        }
    }
}
