<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Payment;
use App\Payments\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/** Where customers land after the provider's payment page. */
class PaymentReturnController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function return(Payment $payment): RedirectResponse
    {
        $payment = $this->payments->refresh($payment);

        return redirect($this->trackingUrl($payment).'?payment='.$payment->status);
    }

    public function cancel(Payment $payment): RedirectResponse
    {
        $payment = $this->payments->refresh($payment);
        if ($payment->isPending() && $payment->provider !== 'fedapay') {
            $payment = $this->payments->settle($payment, Payment::CANCELLED);
        }

        return redirect($this->trackingUrl($payment).'?payment='.$payment->status);
    }

    /** Simulated checkout (no provider keys): details for the page. */
    public function demo(Request $request, Payment $payment): JsonResponse
    {
        $this->authorizeDemo($request, $payment);

        return response()->json(['data' => [
            'channel' => $payment->meta['channel'] ?? 'mobile_money',
            'status' => $payment->status,
            'amount' => $payment->amount,
            'charged_amount' => (float) $payment->charged_amount,
            'charged_currency' => $payment->charged_currency,
            'description' => $payment->payable->paymentDescription(),
            'cancel_url' => $payment->meta['cancel_url'] ?? '/',
        ]]);
    }

    public function demoComplete(Request $request, Payment $payment): JsonResponse
    {
        $this->authorizeDemo($request, $payment);
        $outcome = $request->validate(['outcome' => ['required', 'in:approve,decline']])['outcome'];

        $this->payments->settle($payment, $outcome === 'approve' ? Payment::APPROVED : Payment::DECLINED);

        return response()->json(['redirect' => $this->trackingUrl($payment).'?payment='.$payment->refresh()->status]);
    }

    private function authorizeDemo(Request $request, Payment $payment): void
    {
        $token = $payment->meta['demo_token'] ?? null;
        abort_unless($payment->provider === 'demo' && $token && hash_equals($token, (string) $request->input('token')), 404);
        if (! $payment->isPending() && $request->isMethod('post')) {
            throw ValidationException::withMessages(['outcome' => __('app.payment.already_processed')]);
        }
    }

    private function trackingUrl(Payment $payment): string
    {
        $payable = $payment->payable;

        return $payable instanceof Order ? "/order/{$payable->code}" : "/reservation/{$payable->code}";
    }
}
