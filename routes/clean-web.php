<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\ConsultationHistoryController;
use App\Http\Controllers\PrescriptionController;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('consultations/history', [ConsultationHistoryController::class, 'index'])
        ->name('consultations.history');

    Route::resource('appointments', AppointmentController::class);
    Route::resource('prescriptions', PrescriptionController::class);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
