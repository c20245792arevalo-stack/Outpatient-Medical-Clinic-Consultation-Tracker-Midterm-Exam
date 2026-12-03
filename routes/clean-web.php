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

    Route::get('prescriptions', [PrescriptionController::class, 'index'])
        ->name('prescriptions.index');
    Route::resource('appointments', AppointmentController::class);
    Route::resource('prescriptions', PrescriptionController::class)->except(['index']);

    Route::resource('patients', PatientController::class);
    Route::patch('patients/{patient}/archive', [PatientController::class, 'archive'])->name('patients.archive');
    Route::patch('patients/{patient}/restore', [PatientController::class, 'restore'])->name('patients.restore');
    Route::resource('doctors', DoctorController::class);
    Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
    Route::get('payments/create', [PaymentController::class, 'create'])->name('payments.create');
    Route::post('payments', [PaymentController::class, 'store'])->name('payments.store');
    Route::patch('payments/{payment}/mark-paid', [PaymentController::class, 'markPaid'])->name('payments.mark-paid');
    Route::get('users', [UserController::class, 'index'])->name('users.index');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
