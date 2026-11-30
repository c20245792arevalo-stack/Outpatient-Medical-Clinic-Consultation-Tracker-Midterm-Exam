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
        $doctors = Doctor::query()
            ->withCount('appointments')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('doctors/index', [
            'doctors' => $doctors,
            'filters' => $request->only('search'),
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
            'doctor_fee' => ['required', 'numeric', 'min:0'],
        ]);

        Doctor::create($validated);

        return redirect()->route('doctors.index')
            ->with('success', 'Doctor added successfully.');
    }
}
