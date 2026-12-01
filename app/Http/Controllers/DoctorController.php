<?php

namespace App\Http\Controllers;

use App\Models\Doctor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DoctorController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $doctors = Doctor::query()
            ->withCount('appointments')
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('doctor_name', 'like', "%{$search}%")
                        ->orWhere('doctor_specialty', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('doctors/index', [
            'doctors' => $doctors,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('doctors/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'doctor_name' => ['required', 'string', 'max:255'],
            'doctor_specialty' => ['required', 'string', 'max:255'],
            'doctor_fee' => ['required', 'numeric', 'min:0', 'max:500', 'decimal:0,2'],
        ], [
            'doctor_fee.required' => 'Doctor fee is required.',
            'doctor_fee.numeric' => 'Doctor fee must be a valid number.',
            'doctor_fee.min' => 'Doctor fee cannot be negative.',
            'doctor_fee.max' => 'Doctor fee cannot exceed ₱500.00.',
            'doctor_fee.decimal' => 'Doctor fee must have no more than two decimal places.',
        ]);

        Doctor::create($validated);

        return redirect()->route('doctors.index')
            ->with('success', 'Doctor added successfully.');
    }

    public function edit(Doctor $doctor): Response
    {
        return Inertia::render('doctors/edit', ['doctor' => $doctor]);
    }

    public function update(Request $request, Doctor $doctor): RedirectResponse
    {
        $validated = $request->validate([
            'doctor_name' => ['required', 'string', 'max:255'],
            'doctor_specialty' => ['required', 'string', 'max:255'],
            'doctor_fee' => ['required', 'numeric', 'min:0', 'max:500', 'decimal:0,2'],
        ], [
            'doctor_fee.required' => 'Doctor fee is required.',
            'doctor_fee.numeric' => 'Doctor fee must be a valid number.',
            'doctor_fee.min' => 'Doctor fee cannot be negative.',
            'doctor_fee.max' => 'Doctor fee cannot exceed ₱500.00.',
            'doctor_fee.decimal' => 'Doctor fee must have no more than two decimal places.',
        ]);

        $doctor->update($validated);

        return redirect()->route('doctors.index')
            ->with('success', 'Doctor updated successfully.');
    }

    public function destroy(Doctor $doctor): RedirectResponse
    {
        $doctor->delete();

        return redirect()->route('doctors.index')
            ->with('success', 'Doctor deleted successfully.');
    }
}
