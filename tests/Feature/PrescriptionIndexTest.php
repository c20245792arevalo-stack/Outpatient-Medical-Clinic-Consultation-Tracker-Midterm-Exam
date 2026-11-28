<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\Prescription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrescriptionIndexTest extends TestCase
{
    use RefreshDatabase;

    public function test_prescriptions_page_includes_patient_name_data(): void
    {
        $user = User::factory()->create();

        $patient = Patient::create([
            'patient_full_name' => 'Jane Doe',
            'patient_phone' => '1234567890',
            'patient_date_of_birth' => '2000-01-01',
        ]);

        $doctor = Doctor::create([
            'doctor_name' => 'Dr. Smith',
            'doctor_specialty' => 'Cardiology',
            'doctor_fee' => 1000,
        ]);

        $appointment = Appointment::create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'consultation_date' => now(),
            'diagnosis_notes' => 'Needs follow-up',
        ]);

        Prescription::create([
            'appointment_id' => $appointment->id,
            'prescribe_medicine_name' => 'Paracetamol',
            'prescribe_dosage' => '500mg',
        ]);

        $response = $this->actingAs($user)->get('/prescriptions');

        $response->assertOk();
        $this->assertStringContainsString('Jane Doe', $response->getContent());
        $this->assertStringContainsString('Dr. Smith', $response->getContent());
    }
}
