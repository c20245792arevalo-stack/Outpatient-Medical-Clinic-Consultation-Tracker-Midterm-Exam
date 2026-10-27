<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAppointmentRequest extends FormRequest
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
            'patient_id' => ['sometimes', 'required', 'exists:patients,id'],
            'patient_phone' => ['sometimes', 'required', 'string', 'regex:/^(\+?63|0)?9\d{9}$/'],
            'patient_dob' => ['sometimes', 'required', 'date', 'before:today'],
            'doctor_id' => ['sometimes', 'required', 'string', 'max:150'],
            // Note: If updating past appointments, you might want to drop 'after:now' 
            // or check if consultation_date is being changed.
            'consultation_date' => ['sometimes', 'required', 'date', 'after:now'],
            'diagnosis_notes' => ['nullable', 'string', 'max:5000'],
            'prescriptions' => ['nullable', 'array'],
            'prescriptions.*.prescribe_medicine_name' => ['required_with:prescriptions', 'string', 'max:150'],
            'prescriptions.*.prescribe_dosage' => ['required_with:prescriptions', 'string', 'max:100'],
        ];
    }

    /**
     * Get the error messages for the defined validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'patient_id.exists' => 'The selected patient does not exist.',
            'patient_phone.regex' => 'Enter a valid Philippine mobile number (e.g., 09171234567 or +639171234567).',
            'patient_dob.before' => 'Date of birth must be a past date.',
            'doctor_id.exists' => 'The selected doctor does not exist.',
            'consultation_date.after' => 'The consultation must be scheduled in the future.',
            'prescriptions.*.prescribe_medicine_name.required_with' => 'Medicine name is required.',
            'prescriptions.*.prescribe_dosage.required_with' => 'Dosage is required.',
        ];
    }
}