<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
}
