<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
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

    public function create(): Response
    {
        $appointments = Appointment::query()
            ->with([
                'patient:id,patient_full_name,email,patient_phone',
                'doctor:id,doctor_name,doctor_specialty',
            ])
            ->whereDoesntHave('payment')
            ->latest('consultation_date')
            ->get(['id', 'patient_id', 'doctor_id', 'consultation_date', 'status']);

        return Inertia::render('payments/create', [
            'appointments' => $appointments,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'appointment_id' => ['required', 'integer', 'exists:appointments,id', 'unique:payments,appointment_id'],
            'total_bill_amount' => ['required', 'numeric', 'min:0'],
            'payment_status' => ['required', 'string', 'in:paid,unpaid,pending,cancelled'],
            'payment_method' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ], [
            'appointment_id.unique' => 'A payment has already been recorded for this appointment.',
        ]);

        Payment::create($validated);

        return redirect()->route('payments.index')
            ->with('success', 'Payment recorded successfully.');
    }
}
