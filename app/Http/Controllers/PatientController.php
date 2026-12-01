<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $view = $request->query('view') === 'archived' ? 'archived' : 'active';

        $patients = Patient::query()
            ->withCount([
                'appointments',
                'appointments as completed_appointments_count' => function ($query) {
                    $query->whereRaw('LOWER(status) = ?', ['completed']);
                },
                'appointments as pending_appointments_count' => function ($query) {
                    $query->whereRaw('LOWER(status) = ?', ['pending']);
                },
            ])
            ->when($view === 'archived', fn ($query) => $query->whereNotNull('archived_at'))
            ->when($view === 'active', fn ($query) => $query->whereNull('archived_at'))
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('patient_full_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('patient_phone', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('patients/index', [
            'patients' => $patients,
            'filters' => ['search' => $search, 'view' => $view],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('patients/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'patient_full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', 'unique:patients,email'],
            'patient_phone' => ['required', 'string', 'max:16'],
            'patient_date_of_birth' => ['required', 'date', 'before_or_equal:today'],
        ]);

        Patient::create($validated);

        return redirect()->route('patients.index')
            ->with('success', 'Patient added successfully.');
    }

    public function edit(Patient $patient): Response
    {
        return Inertia::render('patients/edit', ['patient' => $patient]);
    }

    public function update(Request $request, Patient $patient): RedirectResponse
    {
        $validated = $request->validate([
            'patient_full_name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', 'unique:patients,email,' . $patient->id],
            'patient_phone' => ['required', 'string', 'max:16'],
            'patient_date_of_birth' => ['required', 'date', 'before_or_equal:today'],
        ]);

        $patient->update($validated);

        return redirect()->route('patients.index')
            ->with('success', 'Patient updated successfully.');
    }

    public function destroy(Patient $patient): RedirectResponse
    {
        $patient->delete();

        return redirect()->route('patients.index')
            ->with('success', 'Patient deleted successfully.');
    }

    public function archive(Patient $patient): RedirectResponse
    {
        $completedCount = $patient->appointments()
            ->whereRaw('LOWER(status) = ?', ['completed'])
            ->count();

        if ($completedCount === 0) {
            return redirect()->back()->with('error', 'This patient cannot be archived until at least one appointment is completed.');
        }

        $pendingCount = $patient->appointments()
            ->whereRaw('LOWER(status) = ?', ['pending'])
            ->count();

        if ($pendingCount > 0) {
            return redirect()->back()->with('error', 'This patient has upcoming or pending appointments and cannot be archived yet.');
        }

        $patient->update([
            'archived_at' => now(),
            'archived_reason' => 'Completed patient record archived.',
        ]);

        return redirect()->back()->with('success', 'Patient record archived successfully.');
    }

    public function restore(Patient $patient): RedirectResponse
    {
        $patient->update([
            'archived_at' => null,
            'archived_reason' => null,
        ]);

        return redirect()->back()->with('success', 'Patient record restored successfully.');
    }

    public function show(Patient $patient): RedirectResponse
    {
        return redirect()->route('patients.edit', $patient);
    }
}
