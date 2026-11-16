<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAppointmentRequest;
use App\Http\Requests\UpdateAppointmentRequest;
use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Services\ClinicService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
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
        return Inertia::render('appointments/create');
    }

    public function store(StoreAppointmentRequest $request)
    {
        $dateTime = $request->appointment_date . ' ' . $request->appointment_time;
        $doctor = Doctor::where('doctor_name', trim((string) $request->doctor_name))
            ->where('doctor_specialty', trim((string) $request->doctor_specialization))
            ->first();

        if ($doctor && Appointment::where('doctor_id', $doctor->id)
            ->where('consultation_date', $dateTime)
            ->exists()) {
            throw ValidationException::withMessages([
                'appointment_time' => ['This doctor already has an appointment scheduled at the selected date and time.'],
            ]);
        }

        DB::transaction(function () use ($request, $dateTime) {
            $patient = Patient::create([
                'patient_full_name' => $request->patient_name,
                'email' => $request->patient_email,
                'patient_phone' => $request->patient_contact,
                'patient_date_of_birth' => now()->subYears(25)->toDateString(),
            ]);

            $doctor = Doctor::firstOrCreate(
                [
                    'doctor_name' => trim((string) $request->doctor_name),
                    'doctor_specialty' => trim((string) $request->doctor_specialization),
                ],
                ['doctor_fee' => 0.00]
            );

            Appointment::create([
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'consultation_date' => $dateTime,
                'diagnosis_notes' => $request->diagnosis_notes,
                'status' => 'pending',
            ]);
        });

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
        $appointment->load(['patient', 'doctor']);

        return Inertia::render('appointments/edit', [
            'appointment' => $appointment,
        ]);
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment)
    {
        $appointment->load(['patient', 'doctor']);

        if ($request->filled('patient_name') || $request->filled('doctor_name') || $request->filled('appointment_date')) {
            $dateTime = $request->filled('appointment_date') && $request->filled('appointment_time')
                ? $request->appointment_date . ' ' . $request->appointment_time
                : $appointment->consultation_date;

            if ($request->filled('patient_name')) {
                $appointment->patient?->update([
                    'patient_full_name' => $request->patient_name,
                    'email' => $request->patient_email ?? $appointment->patient?->email,
                    'patient_phone' => $request->patient_contact ?? $appointment->patient?->patient_phone,
                ]);
            }

            if ($request->filled('doctor_name')) {
                $appointment->doctor?->update([
                    'doctor_name' => $request->doctor_name,
                    'doctor_specialty' => $request->doctor_specialization ?? $appointment->doctor?->doctor_specialty,
                ]);
            }

            $appointment->update([
                'consultation_date' => $dateTime,
                'diagnosis_notes' => $request->diagnosis_notes ?? $appointment->diagnosis_notes,
                'status' => $request->status ?? $appointment->status,
            ]);
        } else {
            $appointment->update([
                'diagnosis_notes' => $request->diagnosis_notes ?? $appointment->diagnosis_notes,
                'status' => $request->status ?? $appointment->status,
            ]);
        }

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