<?php

namespace App\Http\Requests;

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
            'patient_id' => ['required', 'exists:patients,id'],
            'doctor_id' => ['required', 'exists:doctors,id'], // Ginawa nating exists sa doctors table
            'consultation_date' => ['required', 'date'], // Tinanggal muna ang 'after:now' para makapag-test ka kahit sakaling petsa ngayon
            'diagnosis_notes' => ['nullable', 'string', 'max:5000'],
            'prescriptions' => ['nullable', 'array'],
            'prescriptions.*.prescribe_medicine_name'  => ['required_with:prescriptions', 'string', 'max:150'],
            'prescriptions.*.prescribe_dosage' => ['required_with:prescriptions', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'patient_id.exists' => 'The selected patient does not exist.',
            'doctor_id.exists' => 'The selected doctor does not exist.',
            'consultation_date.required' => 'The consultation date is required.',
            'prescriptions.*.prescribe_medicine_name.required_with' => 'Medicine name is required.',
            'prescriptions.*.prescribe_dosage.required_with' => 'Dosage is required.',
        ];
    }
}