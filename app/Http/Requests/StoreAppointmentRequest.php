<?php

namespace App\Http\Requests;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreAppointmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'patient_name' => ['required', 'string', 'max:255'],
            'patient_email' => ['required', 'email', 'max:255', 'unique:patients,email'],
            'patient_contact' => ['required', 'string', 'max:255'],
            'doctor_name' => ['required', 'string', 'max:255'],
            'doctor_specialization' => ['required', 'string', 'max:255'],
            'appointment_date' => [
                'required',
                'date',
                'after_or_equal:today',
                function ($attribute, $value, $fail) {
                    $selectedDate = Carbon::parse($value);
                    $maxDate = Carbon::today()->addDays(3);

                    if ($selectedDate->greaterThan($maxDate)) {
                        $fail('Appointments can only be booked up to 3 days in advance.');
                    }
                },
            ],
            'appointment_time' => [
                'required',
                'date_format:H:i',
                function ($attribute, $value, $fail) {
                    $time = Carbon::createFromFormat('H:i', $value);

                    if ($time->lt(Carbon::parse('08:00')) || $time->gte(Carbon::parse('16:00'))) {
                        $fail('Appointments can only be booked between 8:00 AM and 4:00 PM.');
                    }
                },
            ],
            'diagnosis_notes' => ['nullable', 'string', 'max:5000'],
            'status' => ['nullable', 'in:pending,completed,cancelled'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if (! $this->filled('appointment_date') || ! $this->filled('appointment_time')) {
                return;
            }

            $time = Carbon::createFromFormat('H:i', $this->appointment_time);
            if ($time->lt(Carbon::parse('08:00')) || $time->gte(Carbon::parse('16:00'))) {
                $validator->errors()->add('appointment_time', 'Appointments can only be booked between 8:00 AM and 4:00 PM.');
                return;
            }

            $dateTime = $this->appointment_date . ' ' . $this->appointment_time;

            $conflictExists = Appointment::query()
                ->whereHas('doctor', function ($query) {
                    $query->where('doctor_name', trim((string) $this->doctor_name))
                        ->where('doctor_specialty', trim((string) $this->doctor_specialization));
                })
                ->where('consultation_date', $dateTime)
                ->exists();

            if ($conflictExists) {
                $validator->errors()->add('appointment_time', 'This doctor already has an appointment scheduled at the selected date and time.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'patient_name.required' => 'Patient name is required.',
            'patient_email.required' => 'Patient email is required.',
            'patient_email.email' => 'Please provide a valid patient email address.',
            'patient_email.unique' => 'This patient email is already registered.',
            'patient_contact.required' => 'Patient contact number is required.',
            'doctor_name.required' => 'Doctor name is required.',
            'doctor_specialization.required' => 'Doctor specialization is required.',
            'appointment_date.required' => 'Appointment date is required.',
            'appointment_date.after_or_equal' => 'Appointment date cannot be in the past.',
            'appointment_date.date' => 'Appointment date must be a valid date.',
            'appointment_time.required' => 'Appointment time is required.',
            'appointment_time.date_format' => 'Appointment time must be in a valid 24-hour format such as 09:30.',
            'status.in' => 'Status must be one of: Pending, Completed, or Cancelled.',
        ];
    }
}