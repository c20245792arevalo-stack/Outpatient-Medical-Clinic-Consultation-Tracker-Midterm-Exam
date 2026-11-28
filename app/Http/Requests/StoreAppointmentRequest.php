<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAppointmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_name' => [
                'required',
                'string',
                'max:255',
            ],

            'patient_email' => [
                'required',
                'email',
                'max:255',
            ],

            'patient_contact' => [
                'required',
                'string',
                'max:255',
            ],

            'patient_date_of_birth' => [
                'required',
                'date',
                'before_or_equal:today',
            ],

            'doctor_name' => [
                'required',
                'string',
                'max:255',
            ],

            'doctor_specialization' => [
                'required',
                'string',
                'max:255',
            ],

            'appointment_date' => [
                'required',
                'date',
            ],

            'appointment_time' => [
                'required',
                'date_format:H:i',
            ],

            'diagnosis_notes' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'status' => [
                'nullable',
                'in:pending,completed,cancelled',
            ],

            'doctor_fee' => [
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
            'patient_date_of_birth.required' => 'Patient date of birth is required.',
            'patient_date_of_birth.date' => 'Please enter a valid date of birth.',
            'patient_date_of_birth.before_or_equal' => 'Date of birth cannot be in the future.',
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