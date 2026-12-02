<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

class Prescription extends Model
{
    protected $fillable = [
        'appointment_id',
        'prescribe_medicine_name',
        'prescribe_dosage',
        'prescribe_frequency',
        'prescribe_duration',
        'prescribe_instructions',
        'notes',
        'status',
    ];

    protected $appends = [
        'doctor_name',
        'doctor_specialty',
        'consultation_date',
    ];

    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    public function patient(): HasOneThrough
    {
        return $this->hasOneThrough(
            Patient::class,
            Appointment::class,
            'id',
            'id',
            'appointment_id',
            'patient_id'
        );
    }

    public function doctor(): HasOneThrough
    {
        return $this->hasOneThrough(
            Doctor::class,
            Appointment::class,
            'id',
            'id',
            'appointment_id',
            'doctor_id'
        );
    }

    public function getDoctorNameAttribute(): ?string
    {
        $appointment = $this->appointment()->with('doctor')->first();

        return $appointment?->doctor?->doctor_name;
    }

    public function getDoctorSpecialtyAttribute(): ?string
    {
        $appointment = $this->appointment()->with('doctor')->first();

        return $appointment?->doctor?->doctor_specialty;
    }

    public function getConsultationDateAttribute(): mixed
    {
        return $this->appointment?->consultation_date ?? $this->created_at;
    }
}