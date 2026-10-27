<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePrescriptionRequest extends FormRequest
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
            'appointment_id' => ['sometimes', 'required', 'exists:appointments,id'],
            'prescribe_medicine_name' => ['sometimes', 'required', 'string', 'max:150'],
            'prescribe_dosage' => ['sometimes', 'required', 'string', 'max:100'],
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
            'appointment_id.exists' => 'The selected appointment does not exist.',
            'prescribe_medicine_name.required' => 'Medicine name is required.',
            'prescribe_dosage.required' => 'Dosage is required.',
        ];
    }
}