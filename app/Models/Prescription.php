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
}
