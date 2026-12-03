<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ConsultationHistoryController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Route::has('register'),
    ]);
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('consultations/history', [ConsultationHistoryController::class, 'index'])
        ->name('consultations.history');

    Route::resource('appointments', AppointmentController::class);
    Route::resource('prescriptions', PrescriptionController::class)->except(['index']);

    Route::get('prescriptions', [PrescriptionController::class, 'index'])
        ->name('prescriptions.index');

    Route::get('patients', [PatientController::class, 'index'])->name('patients.index');
    Route::get('patients/create', [PatientController::class, 'create'])->name('patients.create');
    Route::post('patients', [PatientController::class, 'store'])->name('patients.store');
    Route::get('patients/{patient}/edit', [PatientController::class, 'edit'])->name('patients.edit');
    Route::match(['put', 'patch'], 'patients/{patient}', [PatientController::class, 'update'])->name('patients.update');
    Route::delete('patients/{patient}', [PatientController::class, 'destroy'])->name('patients.destroy');
    Route::patch('patients/{patient}/archive', [PatientController::class, 'archive'])->name('patients.archive');
    Route::patch('patients/{patient}/restore', [PatientController::class, 'restore'])->name('patients.restore');

    Route::get('doctors', [DoctorController::class, 'index'])->name('doctors.index');
    Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
    Route::get('users', [UserController::class, 'index'])->name('users.index');

    Route::get('doctors/create', fn () => redirect()->route('doctors.index'));
    Route::get('payments/create', [PaymentController::class, 'create'])->name('payments.create');
    Route::post('payments', [PaymentController::class, 'store'])->name('payments.store');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';