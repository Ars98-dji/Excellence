<?php

namespace App\Payments;

final class Customer
{
    public function __construct(
        public readonly string $name,
        public readonly string $phone,
        public readonly ?string $email,
        public readonly string $locale,
    ) {}

    /** @return array{0: string, 1: string} */
    public function splitName(): array
    {
        $parts = preg_split('/\s+/', trim($this->name), 2);

        return [$parts[0] ?: 'Client', $parts[1] ?? $parts[0]];
    }
}
