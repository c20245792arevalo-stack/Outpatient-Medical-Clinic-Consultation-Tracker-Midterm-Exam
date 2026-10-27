<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Prescription;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ClinicService
{

    public function paginate(?string $search = null, int $perPage = 10): LengthAwarePaginator
    {
        return Appointment::query()
            ->with(['patient', 'doctor']) 
            ->latest('consultation_date')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function create(array $data): Appointment
    {
        $sanitizedData = $this->sanitizeData($data);

        return DB::transaction(
            fn() => Appointment::create($sanitizedData)
        );
    }

    public function update(Appointment $appointment, array $data): Appointment
    {
        $sanitizedData = $this->sanitizeData($data);

        return DB::transaction(function () use ($appointment, $sanitizedData) {
            $appointment->update($sanitizedData);
            return $appointment;
        });
    }

    public function delete(Appointment $appointment): bool
    {
        return DB::transaction(
            fn() => $appointment->delete()
        );
    }


    public function paginatePrescriptions(?string $search = null, int $perPage = 10): LengthAwarePaginator
    {
        return Prescription::query()
            ->with(['appointment.patient'])
            ->latest()
            ->paginate($perPage)
            ->withQueryString();
    }

    public function createPrescription(array $data): Prescription
    {
        $sanitizedData = $this->sanitizeData($data);

        return DB::transaction(
            fn() => Prescription::create($sanitizedData)
        );
    }

    public function updatePrescription(Prescription $prescription, array $data): Prescription
    {
        $sanitizedData = $this->sanitizeData($data);

        return DB::transaction(function () use ($prescription, $sanitizedData) {
            $prescription->update($sanitizedData);
            return $prescription;
        });
    }

    public function deletePrescription(Prescription $prescription): bool
    {
        return DB::transaction(
            fn() => $prescription->delete()
        );
    }


    protected function sanitizeData(array $data): array
    {
        foreach ($data as $key => $value) {
            if (is_string($value)) {
                $data[$key] = trim(strip_tags($value));
            }
        }

        return $data;
    }
}