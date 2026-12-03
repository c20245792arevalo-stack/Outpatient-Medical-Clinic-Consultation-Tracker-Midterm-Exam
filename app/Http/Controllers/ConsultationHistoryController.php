<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Patient;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ConsultationHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $completedAppointments = Appointment::query()
            ->with(['patient', 'doctor'])
            ->whereRaw('LOWER(status) = ?', ['completed'])
            ->when($search !== '', function ($query) use ($search) {
                $query->whereHas('patient', function ($patientQuery) use ($search) {
                    $patientQuery->where('patient_full_name', 'like', '%' . $search . '%');
                });
            })
            ->orderByDesc('consultation_date')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('consultations/history', [
            'completedAppointments' => $completedAppointments,
            'stats' => [
                'totalPatients' => Patient::count(),
                'consultationsToday' => Appointment::query()
                    ->whereDate('consultation_date', today())
                    ->whereRaw('LOWER(status) = ?', ['completed'])
                    ->count(),
            ],
            'filters' => [
                'search' => $search,
            ],
        ]);
    }
}
