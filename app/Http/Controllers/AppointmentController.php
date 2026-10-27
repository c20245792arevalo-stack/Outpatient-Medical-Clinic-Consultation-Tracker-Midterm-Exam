<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentRequest;
use App\Models\Appointment;
use App\Services\ClinicService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AppointmentController extends Controller
{
    public function __construct(
        private readonly ClinicService $clinicService
    ) {}

    public function index(Request $req): Response
    {
        $search = $req->search;

        $appointments = $this->clinicService->paginate(
            is_string($search) ? $search : null, 
            10
        );

        return Inertia::render('appointments/index', [
            'appointments' => $appointments,
            'filters' => [
                'search' => is_string($search) ? $search : "",
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('appointments/create', [
            'patients' => \App\Models\Patient::all(),
            'doctors' => \App\Models\Doctor::all(),
        ]);
    }

    public function store(StoreAppointmentRequest $request)
    {
        $this->clinicService->create($request->validated());

        return redirect()->route('appointments.index')
                        ->with('success', 'Appointment successfully created.');
    }

    public function show(Appointment $appointment): Response
    {
        return Inertia::render('appointments/show', [
        'appointment' => $appointment->load(['patient', 'prescriptions']),
        ]);
    }

    public function edit(Appointment $appointment): Response
    {
        return Inertia::render('appointments/edit', [
            'appointment' => $appointment,
        ]);
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment)
    {
        $this->clinicService->update($appointment, $request->validated());

        return redirect()->route('appointments.index')
                        ->with('success', 'Appointment successfully updated.');
    }

    public function destroy(Appointment $appointment)
    {
        $this->clinicService->delete($appointment);

        return redirect()->route('appointments.index')
                        ->with('success', 'Appointment successfully deleted.');
    }
}