<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Prescription;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $completedAppointments = Appointment::query()
            ->with(['patient', 'doctor'])
            ->whereRaw('LOWER(status) = ?', ['completed'])
            ->orderByDesc('consultation_date')
            ->orderByDesc('id')
            ->limit(8)
            ->get();

        return Inertia::render('dashboard', [
            'completedAppointments' => $completedAppointments,
            'stats' => [
                'patients' => Patient::count(),
                'doctors' => Doctor::count(),
                'appointmentsToday' => Appointment::query()
                    ->whereDate('consultation_date', today())
                    ->count(),
                'prescriptions' => Prescription::count(),
            ],
        ]);
    }
}
