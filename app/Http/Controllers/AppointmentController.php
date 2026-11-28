<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentRequest;
use App\Models\Appointment;
use App\Services\ClinicService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    protected ClinicService $clinicService;

    public function __construct(ClinicService $clinicService)
    {
        $this->clinicService = $clinicService;
    }

    public function index(Request $request)
    {
        $appointments = $this->clinicService->paginate(
            $request->input('search'),
            10
        );

        return Inertia::render('appointments/index', [
            'appointments' => $appointments,
            'filters' => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('appointments/create');
    }

    public function store(StoreAppointmentRequest $request)
    {
        $this->clinicService->createAppointment(
            $request->validated()
        );

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment created successfully.');
    }

    public function show(Appointment $appointment)
    {
        $appointment->load([
            'patient',
            'doctor',
            'prescriptions',
        ]);

        return Inertia::render('appointments/show', [
            'appointment' => $appointment,
        ]);
    }

    public function edit(Appointment $appointment)
    {
        $appointment->load([
            'patient',
            'doctor',
        ]);

        return Inertia::render('appointments/edit', [
            'appointment' => $appointment,
        ]);
    }

    public function update(
        UpdateAppointmentRequest $request,
        Appointment $appointment
    ) {
        $this->clinicService->updateAppointment(
            $appointment,
            $request->validated()
        );

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment updated successfully.');
    }

    public function destroy(Appointment $appointment)
    {
        $this->clinicService->delete($appointment);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Appointment deleted successfully.');
    }
}