<?php

return [
    'name' => "L'Excellence",
    'phone' => '+229 01 97 11 22 33',
    'address' => 'Boulevard de la Marina, Haie Vive, Cotonou',

    // Service windows per ISO weekday (1 = Monday). Times are the first and last bookable slot.
    'services' => [
        1 => [['19:00', '22:00']],                 // Monday: dinner only
        2 => [['12:00', '14:00'], ['19:00', '22:00']],
        3 => [['12:00', '14:00'], ['19:00', '22:00']],
        4 => [['12:00', '14:00'], ['19:00', '22:00']],
        5 => [['12:00', '14:00'], ['19:00', '22:30']],
        6 => [['12:00', '14:30'], ['19:00', '22:30']],
        7 => [['12:00', '15:00']],
    ],
    'slot_minutes' => 30,

    // Seats that can be booked online for tables starting within the same window.
    'seats' => 40,
    'table_duration_minutes' => 120,
    'max_party_online' => 10,
    'booking_days_ahead' => 60,

    // Deposit per guest, deducted from the bill on the day.
    'deposit_per_guest' => (int) env('RESTAURANT_DEPOSIT_PER_GUEST', 5000),

    // Unpaid bookings and orders release their slot after this delay.
    'pending_expiry_minutes' => 30,

    'pickup_lead_minutes' => 30,

    // XOF is pegged to the euro; PayPal does not support XOF.
    'xof_per_eur' => 655.957,
];
