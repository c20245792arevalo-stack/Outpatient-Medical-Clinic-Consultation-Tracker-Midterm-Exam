<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $payments = Payment::query()
            ->with([
                'appointment.patient:id,patient_full_name,email,patient_phone',
                'appointment.doctor:id,doctor_name,doctor_specialty',
            ])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'filters' => $request->only('search'),
        ]);
    }
}
