<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePrescriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'appointment_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:appointments,id',
            ],

            'prescribe_medicine_name' => [
                'sometimes',
                'required',
                'string',
                'max:150',
            ],

            'prescribe_dosage' => [
                'sometimes',
                'required',
                'string',
                'max:100',
            ],
            'prescribe_frequency' => ['nullable', 'string', 'max:100'],
            'prescribe_duration' => ['nullable', 'string', 'max:100'],
            'prescribe_instructions' => ['nullable', 'string', 'max:2000'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', 'required', 'string', 'in:completed,pending,cancelled'],
        ];
    }

    public function messages(): array
    {
        return [
            'appointment_id.required' => 'An appointment must be specified.',
            'appointment_id.exists' => 'The selected appointment does not exist.',
            'prescribe_medicine_name.required' => 'Medicine name is required.',
            'prescribe_dosage.required' => 'Dosage is required.',
        ];
    }
}
