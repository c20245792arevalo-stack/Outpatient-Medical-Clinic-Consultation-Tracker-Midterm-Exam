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

    public function index(): Response
    {
        $prescriptions = Prescription::with('patient')->latest()->get(); // NEED FURTHER OPTIMIZATION

        return Inertia::render('prescriptions/index', [
            'prescriptions' => $prescriptions,
        ]);
    }

    public function create(): Response
    {
        $appointments = Appointment::with('patient')->get(); // NEED FURTHER OPTIMIZATION

        return Inertia::render('prescriptions/create', [
            'appointments' => $appointments,
        ]);
    }

    public function store(StorePrescriptionRequest $request)
    {
        // THIS MUST BE DONE N UR SERVICES AND FORM REQUESTS
        Prescription::create([
            'appointment_id' => $request->appointment_id,
            'prescribe_medicine_name' => $request->prescribe_medicine_name,
            'prescribe_dosage' => $request->prescribe_dosage,
        ]);

        return redirect()->route('prescriptions.index')
            ->with('success', 'Prescription saved successfully!');
    }

    public function edit(Prescription $prescription): Response
    {
        return Inertia::render('prescriptions/edit', [
            'prescription' => $prescription,
        ]);
    }

    public function update(UpdatePrescriptionRequest $request, Prescription $prescription)
    {
        $prescription->update($request->validated());

        return redirect()->route('prescriptions.index')
                        ->with('success', 'Prescription successfully updated.');
    }

    public function destroy(Prescription $prescription)
    {
        $prescription->delete();

        return redirect()->route('prescriptions.index')
                        ->with('success', 'Prescription successfully deleted.');
    }
}