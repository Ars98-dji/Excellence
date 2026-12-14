<?php

namespace App\Payments;

use RuntimeException;

/** The provider could not be reached or refused the request. Shown to the customer as a retryable error. */
class PaymentException extends RuntimeException {}
