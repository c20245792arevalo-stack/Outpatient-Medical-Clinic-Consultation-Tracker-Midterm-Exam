<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Patient extends Model
{
    protected $fillable = [
        'patient_full_name',
        'email',
        'patient_phone',
        'patient_date_of_birth',
        'archived_at',
        'archived_reason',
    ];

    protected function casts(): array
    {
        return [
            'archived_at' => 'datetime',
        ];
    }

    protected $appends = ['name'];

    public function getNameAttribute(): string
    {
        return $this->patient_full_name;
    }

    public function appointments(): HasMany
    {
        return $this->hasMany(Appointment::class);
    }
}
