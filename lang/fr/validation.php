<?php

// Only the rules this application uses are translated.
return [
    'after' => 'La date :attribute doit être postérieure au :date.',
    'after_or_equal' => 'La date :attribute doit être le :date ou plus tard.',
    'array' => 'Le champ :attribute doit être une liste.',
    'before' => 'La date :attribute doit être antérieure au :date.',
    'before_or_equal' => 'La date :attribute doit être le :date ou avant.',
    'between' => [
        'numeric' => 'Le champ :attribute doit être compris entre :min et :max.',
        'string' => 'Le champ :attribute doit contenir entre :min et :max caractères.',
    ],
    'boolean' => 'Le champ :attribute doit être vrai ou faux.',
    'date' => 'Le champ :attribute n\'est pas une date valide.',
    'date_format' => 'Le champ :attribute doit respecter le format :format.',
    'email' => 'Le champ :attribute doit être une adresse e-mail valide.',
    'exists' => 'La valeur sélectionnée pour :attribute est invalide.',
    'image' => 'Le fichier :attribute doit être une image.',
    'in' => 'La valeur sélectionnée pour :attribute est invalide.',
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'max' => [
        'array' => 'Le champ :attribute ne peut pas contenir plus de :max éléments.',
        'file' => 'Le fichier :attribute ne doit pas dépasser :max Ko.',
        'numeric' => 'Le champ :attribute ne peut pas dépasser :max.',
        'string' => 'Le champ :attribute ne peut pas dépasser :max caractères.',
    ],
    'mimes' => 'Le fichier :attribute doit être de type : :values.',
    'min' => [
        'array' => 'Le champ :attribute doit contenir au moins :min élément(s).',
        'numeric' => 'Le champ :attribute doit être au moins :min.',
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
    ],
    'numeric' => 'Le champ :attribute doit être un nombre.',
    'present' => 'Le champ :attribute doit être présent.',
    'regex' => 'Le format du champ :attribute est invalide.',
    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être un texte.',
    'unique' => 'Cette valeur de :attribute est déjà utilisée.',

    'attributes' => [
        'name' => 'nom', 'email' => 'e-mail', 'phone' => 'téléphone', 'message' => 'message', 'subject' => 'objet',
        'password' => 'mot de passe', 'preferred_date' => 'souhaitée', 'time_slot' => 'créneau', 'mode' => 'type de visite',
        'title.fr' => 'titre (FR)', 'title.en' => 'titre (EN)', 'description.fr' => 'description (FR)',
        'type' => 'type', 'transaction' => 'transaction', 'status' => 'statut', 'price' => 'prix', 'city' => 'ville',
        'district' => 'quartier', 'surface' => 'surface', 'bedrooms' => 'chambres', 'bathrooms' => 'salles de bain',
        'year_built' => 'année de construction', 'images' => 'photos', 'images.*' => 'photo',
        'full_name' => 'nom complet', 'profession' => 'profession', 'id_number' => 'n° de pièce d\'identité',
        'property_id' => 'bien', 'tenant_id' => 'locataire', 'start_date' => 'de début', 'end_date' => 'de fin',
        'monthly_rent' => 'loyer mensuel', 'deposit' => 'dépôt de garantie', 'payment_day' => 'jour de paiement',
        'amount' => 'montant', 'method' => 'mode de paiement', 'paid_at' => 'de paiement', 'priority' => 'priorité', 'cost' => 'coût',
    ],
];
