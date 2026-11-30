<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePrescriptionRequest;
use App\Http\Requests\UpdatePrescriptionRequest;
use App\Models\Prescription;
use App\Models\Appointment;
use App\Services\ClinicService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    public function __construct(
        private readonly ClinicService $clinicService
    ) {}

    // Display all prescriptions
    public function index(Request $request): Response
    {
        $prescriptions = $this->clinicService->paginatePrescriptions(
            $request->input('search'),
            10
        );

        return Inertia::render('prescriptions/index', [
            'prescriptions' => $prescriptions,
            'filters' => $request->only('search'),
        ]);
    }

    // Display the create form
    public function create(): Response
    {
        $appointments = Appointment::query()
            ->with('patient:id,patient_full_name')
            ->latest()
            ->get(['id', 'patient_id', 'consultation_date']);

        return Inertia::render('prescriptions/create', [
            'appointments' => $appointments,
        ]);
    }

    // Store a new prescription
    public function store(
        StorePrescriptionRequest $request
    ): RedirectResponse {
        $this->clinicService->createPrescription(
            $request->validated()
        );

        return redirect()->route('prescriptions.index')
            ->with('success', 'Prescription saved successfully!');
    }

    // Display the edit form
    public function edit(Prescription $prescription): Response
    {
        return Inertia::render('prescriptions/edit', [
            'prescription' => $prescription,
        ]);
    }

    // Update an existing prescription
    public function update(
        UpdatePrescriptionRequest $request,
        Prescription $prescription
    ): RedirectResponse {
        $this->clinicService->updatePrescription(
            $prescription,
            $request->validated()
        );

        return redirect()->route('prescriptions.index')
            ->with('success', 'Prescription successfully updated.');
    }

    // Delete a prescription
    public function destroy(
        Prescription $prescription
    ): RedirectResponse {
        $this->clinicService->deletePrescription($prescription);

        return redirect()->route('prescriptions.index')
            ->with('success', 'Prescription successfully deleted.');
    }
}
