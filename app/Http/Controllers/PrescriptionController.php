<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePrescriptionRequest;
use App\Http\Requests\UpdatePrescriptionRequest;
use App\Models\Prescription;
use App\Models\Appointment;
use App\Services\ClinicService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PrescriptionController extends Controller
{
    public function __construct(
        private readonly ClinicService $clinicService
    ) {}

    public function index(Request $req): Response
    {
        $search = $req->search;

        $prescriptions = $this->clinicService->paginatePrescriptions(
            is_string($search) ? $search : null, 
            10
        );

        return Inertia::render('prescriptions/index', [
            'prescriptions' => $prescriptions,
            'filters' => [
                'search' => is_string($search) ? $search : "",
            ],
        ]);
    }

    public function create(): Response
    {
        $appointments = Appointment::with('patient')->get();

        return Inertia::render('prescriptions/create', [
            'appointments' => $appointments,
        ]);
    }

    public function store(StorePrescriptionRequest $request)
    {
        $this->clinicService->createPrescription($request->validated());

        return redirect()->route('prescriptions.index')
                        ->with('success', 'Prescription successfully created.');
    }

    public function edit(Prescription $prescription): Response
    {
        return Inertia::render('prescriptions/edit', [
            'prescription' => $prescription,
        ]);
    }

    public function update(UpdatePrescriptionRequest $request, Prescription $prescription)
    {
        $this->clinicService->updatePrescription($prescription, $request->validated());

        return redirect()->route('prescriptions.index')
                        ->with('success', 'Prescription successfully updated.');
    }

    public function destroy(Prescription $prescription)
    {
        $this->clinicService->deletePrescription($prescription);

        return redirect()->route('prescriptions.index')
                        ->with('success', 'Prescription successfully deleted.');
    }
}