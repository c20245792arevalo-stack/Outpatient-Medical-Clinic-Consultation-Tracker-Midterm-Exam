<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],

            'patient_email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
            ],

            'patient_contact' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],

            'doctor_name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],

            'doctor_specialization' => [
                'sometimes',
                'required',
                'string',
                'max:255',
            ],

            'appointment_date' => [
                'sometimes',
                'required',
                'date',
            ],

            'appointment_time' => [
                'sometimes',
                'required',
                'date_format:H:i',
            ],

            'diagnosis_notes' => [
                'sometimes',
                'nullable',
                'string',
                'max:5000',
            ],

            'status' => [
                'sometimes',
                'required',
                Rule::in([
                    'pending',
                    'completed',
                    'cancelled',
                ]),
            ],

            'doctor_fee' => [
                'sometimes',
                'required',
                'numeric',
                'min:0',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'patient_name.required' => 'Patient name is required.',
            'patient_email.required' => 'Patient email is required.',
            'patient_email.email' => 'Please enter a valid email address.',
            'patient_contact.required' => 'Patient contact number is required.',
            'doctor_name.required' => 'Doctor name is required.',
            'doctor_specialization.required' => 'Doctor specialization is required.',
            'appointment_date.required' => 'Appointment date is required.',
            'appointment_time.required' => 'Appointment time is required.',
            'appointment_time.date_format' => 'Please enter a valid appointment time.',
            'status.in' => 'Please select a valid appointment status.',
            'doctor_fee.required' => 'Doctor fee is required.',
            'doctor_fee.numeric' => 'Doctor fee must be a valid number.',
            'doctor_fee.min' => 'Doctor fee cannot be negative.',
        ];
    }
}