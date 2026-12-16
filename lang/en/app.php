<?php

return [
    'chat_unavailable' => "The assistant is not available right now. Call us on +229 01 97 11 22 33.",
    'chat_busy' => "The assistant has had a lot of questions today. Try again tomorrow or call us on +229 01 97 11 22 33.",
    'meta_title' => "L'Excellence · Restaurant in Cotonou · Book a table, order delivery",
    'meta_description' => 'Chef-driven cuisine between Benin and France. Book a table, order delivery or pickup, pay with Mobile Money or PayPal.',
    'order' => [
        'dish_unavailable' => 'This dish can no longer be ordered. Please remove it from your basket.',
        'zone_invalid' => 'Please choose a delivery area.',
        'min_order' => 'The minimum order for this area is :amount FCFA.',
        'closed_now' => 'The kitchen is closed right now. Please choose a time slot.',
        'slot_invalid' => 'This time slot is no longer available. Please choose another one.',
        'cannot_advance' => 'This order is already finished.',
        'cannot_cancel' => 'An order that is ready or out for delivery can no longer be cancelled.',
    ],
    'reservation' => [
        'slot_taken' => 'This time slot has just filled up. Please choose another time.',
        'invalid_transition' => 'This status change is not allowed.',
    ],
    'payment' => [
        'order' => "Order :code · L'Excellence",
        'reservation' => "Deposit for booking :code (:count guests) · L'Excellence",
        'unavailable' => 'The payment service is not responding. Please try again in a moment or choose another payment method.',
        'not_due' => 'No payment is due for this booking or order.',
        'already_processed' => 'This payment has already been processed.',
    ],
];
