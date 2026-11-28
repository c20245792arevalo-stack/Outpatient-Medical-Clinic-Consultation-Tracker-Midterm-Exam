<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Prescription;
use Carbon\Carbon;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ClinicService
{
    /*
    |--------------------------------------------------------------------------
    | APPOINTMENT METHODS
    |--------------------------------------------------------------------------
    */

    public function paginate(
        ?string $search = null,
        int $perPage = 10
    ): LengthAwarePaginator {

        return Appointment::query()
            ->with([
                'patient:id,patient_full_name,email,patient_phone',
                'doctor:id,doctor_name,doctor_specialty,doctor_fee',
            ])
            ->when($search, function ($query, $search) {
                $search = trim($search);

                $query->where(function ($query) use ($search) {
                    $query->whereHas('patient', function ($patientQuery) use ($search) {
                        $patientQuery->where(
                            'patient_full_name',
                            'like',
                            "%{$search}%"
                        );
                    });

                    $query->orWhereHas('doctor', function ($doctorQuery) use ($search) {
                        $doctorQuery->where(
                            'doctor_name',
                            'like',
                            "%{$search}%"
                        );
                    });
                });
            })
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function createAppointment(array $data): Appointment
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {

            $dateTime = $this->combineDateAndTime(
                $data['appointment_date'],
                $data['appointment_time']
            );

            $this->validateAppointmentSchedule($dateTime);

            $doctor = Doctor::firstOrCreate(
                [
                    'doctor_name' => $data['doctor_name'],
                    'doctor_specialty' => $data['doctor_specialization'],
                ],
                [
                    'doctor_fee' => $data['doctor_fee'],
                ]
            );

            $doctor->update([
                'doctor_fee' => $data['doctor_fee'],
            ]);

            $this->checkAppointmentConflict(
                $doctor->id,
                $dateTime
            );

            /*
             * Look up returning patient by email first so we reuse their
             * existing patient_id and avoid duplicate patient records.
             */
            $patient = Patient::where('email', $data['patient_email'])->first();

            if ($patient) {
                $patient->update([
                    'patient_full_name' => $data['patient_name'],
                    'patient_phone' => $data['patient_contact'],
                    'patient_date_of_birth' => $data['patient_date_of_birth'],
                ]);
            } else {
                $patient = Patient::create([
                    'patient_full_name' => $data['patient_name'],
                    'email' => $data['patient_email'],
                    'patient_phone' => $data['patient_contact'],
                    'patient_date_of_birth' => $data['patient_date_of_birth'],
                ]);
            }

            return Appointment::create([
                'patient_id' => $patient->id,
                'doctor_id' => $doctor->id,
                'consultation_date' => $dateTime,
                'diagnosis_notes' => $data['diagnosis_notes'] ?? null,
                'status' => $data['status'] ?? 'pending',
            ]);
        });
    }

    public function updateAppointment(
        Appointment $appointment,
        array $data
    ): Appointment {

        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($appointment, $data) {

            $appointment->loadMissing([
                'patient',
                'doctor',
            ]);

            /*
             * Switch to existing patient if another patient already owns
             * the given email; otherwise update the current patient safely.
             */
            $patientData = [];

            if (array_key_exists('patient_name', $data)) {
                $patientData['patient_full_name'] = $data['patient_name'];
            }

            if (array_key_exists('patient_contact', $data)) {
                $patientData['patient_phone'] = $data['patient_contact'];
            }

            if (array_key_exists('patient_email', $data)) {
                $existingOwner = Patient::where('email', $data['patient_email'])
                    ->where('id', '!=', $appointment->patient_id)
                    ->first();

                if ($existingOwner) {
                    $existingOwner->update(array_filter([
                        'patient_full_name' => $data['patient_name'] ?? null,
                        'patient_phone' => $data['patient_contact'] ?? null,
                    ], fn ($value) => !is_null($value)));

                    $appointment->patient_id = $existingOwner->id;
                    $patientData = [];
                } else {
                    $patientData['email'] = $data['patient_email'];
                }
            }

            if (!empty($patientData) && $appointment->patient) {
                $appointment->patient->update($patientData);
            }

            /*
             * Find or create the selected doctor.
             * This avoids changing the details of a doctor
             * who may be connected to other appointments.
             */

            $doctorChanged =
                isset($data['doctor_name']) ||
                isset($data['doctor_specialization']) ||
                isset($data['doctor_fee']);

            if ($doctorChanged) {
                $doctorName = $data['doctor_name']
                    ?? $appointment->doctor->doctor_name;

                $doctorSpecialty = $data['doctor_specialization']
                    ?? $appointment->doctor->doctor_specialty;

                $doctorFee = $data['doctor_fee']
                    ?? $appointment->doctor->doctor_fee
                    ?? 0;

                $doctor = Doctor::firstOrCreate(
                    [
                        'doctor_name' => $doctorName,
                        'doctor_specialty' => $doctorSpecialty,
                    ],
                    [
                        'doctor_fee' => $doctorFee,
                    ]
                );

                $doctor->update([
                    'doctor_fee' => $doctorFee,
                ]);

                $appointment->doctor_id = $doctor->id;
            }

            /*
             * Preserve the existing date or time
             * if only one of them is changed.
             */

            $currentDateTime = Carbon::parse(
                $appointment->consultation_date
            );

            $date = $data['appointment_date']
                ?? $currentDateTime->format('Y-m-d');

            $time = $data['appointment_time']
                ?? $currentDateTime->format('H:i');

            $dateTime = $this->combineDateAndTime($date, $time);

            $this->validateAppointmentSchedule($dateTime);

            $this->checkAppointmentConflict(
                $appointment->doctor_id,
                $dateTime,
                $appointment->id
            );

            /*
             * Update appointment information.
             */

            $appointment->consultation_date = $dateTime;

            if (array_key_exists('diagnosis_notes', $data)) {
                $appointment->diagnosis_notes = $data['diagnosis_notes'];
            }

            if (array_key_exists('status', $data)) {
                $appointment->status = $data['status'];
            }

            $appointment->save();

            return $appointment->fresh([
                'patient',
                'doctor',
            ]);
        });
    }

    public function delete(Appointment $appointment): bool
    {
        return DB::transaction(function () use ($appointment) {
            return $appointment->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | APPOINTMENT SCHEDULE VALIDATION
    |--------------------------------------------------------------------------
    */

    private function combineDateAndTime(
        string $date,
        string $time
    ): Carbon {

        return Carbon::createFromFormat(
            'Y-m-d H:i',
            $date . ' ' . $time
        );
    }

    private function validateAppointmentSchedule(
        Carbon $dateTime
    ): void {

        $today = Carbon::today();
        $maximumDate = Carbon::today()->addDays(3);

        $selectedDate = $dateTime->toDateString();

        if ($selectedDate < $today->toDateString()) {
            throw ValidationException::withMessages([
                'appointment_date' => 'You cannot select a past date.',
            ]);
        }

        if ($selectedDate > $maximumDate->toDateString()) {
            throw ValidationException::withMessages([
                'appointment_date' => 'Appointments can only be booked up to 3 days in advance.',
            ]);
        }

        $startTime = '08:00';
        $endTime = '16:00';

        $selectedTime = $dateTime->format('H:i');

        if ($selectedTime < $startTime || $selectedTime >= $endTime) {
            throw ValidationException::withMessages([
                'appointment_time' => 'Appointments can only be booked between 8:00 AM and 4:00 PM.',
            ]);
        }
    }

    private function checkAppointmentConflict(
        int $doctorId,
        Carbon $dateTime,
        ?int $excludeAppointmentId = null
    ): void {

        $conflictExists = Appointment::query()
            ->where('doctor_id', $doctorId)
            ->where('consultation_date', $dateTime->format('Y-m-d H:i:s'))
            ->when($excludeAppointmentId, function ($query, $id) {
                $query->where('id', '!=', $id);
            })
            ->exists();

        if ($conflictExists) {
            throw ValidationException::withMessages([
                'appointment_time' => 'This doctor already has an appointment scheduled at the selected date and time.',
            ]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | PRESCRIPTION METHODS
    |--------------------------------------------------------------------------
    */

    public function paginatePrescriptions(
        ?string $search = null,
        int $perPage = 10
    ): LengthAwarePaginator {

        $prescriptions = Prescription::query()
            ->with([
                'patient',
                'doctor',
                'appointment:id,patient_id,doctor_id,consultation_date,diagnosis_notes,status',
                'appointment.patient:id,patient_full_name,email,patient_phone',
                'appointment.doctor:id,doctor_name,doctor_specialty',
            ])
            ->when($search, function ($query, $search) {
                $search = trim($search);

                $query->where(function ($query) use ($search) {
                    $query->whereHas('appointment.patient', function ($patientQuery) use ($search) {
                        $patientQuery->where(
                            'patient_full_name',
                            'like',
                            "%{$search}%"
                        );
                    })->orWhereHas('appointment.doctor', function ($doctorQuery) use ($search) {
                        $doctorQuery->where(
                            'doctor_name',
                            'like',
                            "%{$search}%"
                        );
                    });
                });
            })
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        $prescriptions->getCollection()->transform(function (Prescription $prescription) {
            $appointment = $prescription->appointment
                ?? Appointment::with(['patient', 'doctor'])->find($prescription->appointment_id);

            $prescription->setRelation('appointment', $appointment);

            $patient = $prescription->patient
                ?? $appointment?->patient;

            $prescription->setRelation('patient', $patient);

            $doctor = $prescription->doctor
                ?? $appointment?->doctor
                ?? ($appointment?->doctor_id
                    ? Doctor::find($appointment->doctor_id)
                    : null);

            $prescription->setRelation('doctor', $doctor);

            $prescription->setAttribute(
                'doctor_name',
                $doctor?->doctor_name
            );

            $prescription->setAttribute(
                'doctor_specialty',
                $doctor?->doctor_specialty
            );

            $prescription->setAttribute(
                'consultation_date',
                $appointment?->consultation_date
                    ?? $prescription->created_at
            );

            return $prescription;
        });

        return $prescriptions;
    }

    public function createPrescription(array $data): Prescription
    {
        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($data) {
            return Prescription::create($data);
        });
    }

    public function updatePrescription(
        Prescription $prescription,
        array $data
    ): Prescription {

        $data = $this->sanitizeData($data);

        return DB::transaction(function () use ($prescription, $data) {
            $prescription->update($data);

            return $prescription->fresh();
        });
    }

    public function deletePrescription(Prescription $prescription): bool
    {
        return DB::transaction(function () use ($prescription) {
            return $prescription->delete();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | DATA SANITIZATION
    |--------------------------------------------------------------------------
    */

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