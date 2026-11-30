<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ConsultationHistoryController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return Inertia::render('welcome');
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
    Route::get('doctors', [DoctorController::class, 'index'])->name('doctors.index');
    Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
    Route::get('users', [UserController::class, 'index'])->name('users.index');

    Route::get('patients/create', fn () => redirect()->route('patients.index'));
    Route::get('doctors/create', fn () => redirect()->route('doctors.index'));
    Route::get('payments/create', fn () => redirect()->route('payments.index'));
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';