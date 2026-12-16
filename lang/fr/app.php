<?php

return [
    'chat_unavailable' => "L’assistant n’est pas disponible pour le moment. Appelez-nous au +229 01 97 11 22 33.",
    'chat_busy' => "L’assistant a reçu beaucoup de questions aujourd’hui. Réessayez demain ou appelez-nous au +229 01 97 11 22 33.",
    'meta_title' => "L'Excellence · Restaurant à Cotonou · Réservation et livraison",
    'meta_description' => "Cuisine d'auteur entre Bénin et France. Réservez une table, commandez en livraison ou à emporter, payez par Mobile Money ou PayPal.",
    'order' => [
        'dish_unavailable' => "Ce plat n'est plus disponible à la commande. Retirez-le du panier.",
        'zone_invalid' => 'Choisissez une zone de livraison.',
        'min_order' => 'Le minimum de commande pour cette zone est de :amount FCFA.',
        'closed_now' => 'La cuisine est fermée en ce moment. Choisissez un créneau.',
        'slot_invalid' => "Ce créneau n'est plus disponible. Choisissez-en un autre.",
        'cannot_advance' => 'Cette commande est déjà terminée.',
        'cannot_cancel' => 'Une commande prête ou en livraison ne peut plus être annulée.',
    ],
    'reservation' => [
        'slot_taken' => "Ce créneau vient d'être complet. Choisissez un autre horaire.",
        'invalid_transition' => "Ce changement de statut n'est pas possible.",
    ],
    'payment' => [
        'order' => "Commande :code · L'Excellence",
        'reservation' => "Acompte réservation :code (:count couverts) · L'Excellence",
        'unavailable' => 'Le service de paiement ne répond pas. Réessayez dans un instant ou choisissez un autre moyen de paiement.',
        'not_due' => 'Aucun paiement n’est attendu pour ce dossier.',
        'already_processed' => 'Ce paiement a déjà été traité.',
    ],
];
