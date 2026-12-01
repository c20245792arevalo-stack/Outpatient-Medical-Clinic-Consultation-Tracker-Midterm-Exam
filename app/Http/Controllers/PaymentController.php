<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $payments = Payment::query()
            ->with([
                'appointment.patient:id,patient_full_name,email,patient_phone',
                'appointment.doctor:id,doctor_name,doctor_specialty',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('payment_status', 'like', "%{$search}%")
                        ->orWhere('total_bill_amount', 'like', "%{$search}%")
                        ->orWhereHas('appointment.patient', fn ($patient) =>
                            $patient->where('patient_full_name', 'like', "%{$search}%")
                        )
                        ->orWhereHas('appointment.doctor', fn ($doctor) =>
                            $doctor->where('doctor_name', 'like', "%{$search}%")
                        );
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'filters' => ['search' => $search],
        ]);
    }

    public function markPaid(Payment $payment): RedirectResponse
    {
        $payment->update(['payment_status' => 'paid']);

        return redirect()->route('payments.index')
            ->with('success', 'Payment marked as paid.');
    }
}
