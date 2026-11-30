<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AppointmentStoreDirectCreateTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_a_patient_and_doctor_and_links_the_appointment_atomically(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post('/appointments', [
            'patient_name' => 'Alice Smith',
            'patient_email' => 'alice@example.com',
            'patient_contact' => '+639123456789',
            'patient_date_of_birth' => '2000-01-01',
            'doctor_name' => 'Dr. Grace',
            'doctor_specialization' => 'Cardiology',
            'doctor_fee' => 300,
            'appointment_date' => now()->addDay()->toDateString(),
            'appointment_time' => '09:30',
            'diagnosis_notes' => 'Follow-up consultation',
        ]);

        $response->assertRedirect('/appointments');

        $this->assertDatabaseHas('patients', [
            'patient_full_name' => 'Alice Smith',
            'email' => 'alice@example.com',
            'patient_phone' => '+639123456789',
        ]);

        $this->assertDatabaseHas('doctors', [
            'doctor_name' => 'Dr. Grace',
            'doctor_specialty' => 'Cardiology',
            'doctor_fee' => '300.00',
        ]);

        $this->assertDatabaseHas('appointments', [
            'status' => 'pending',
            'diagnosis_notes' => 'Follow-up consultation',
        ]);
    }

    public function test_it_restricts_appointment_status_to_pending_completed_or_cancelled(): void
    {
        $this->actingAs(User::factory()->create());

        $patient = Patient::create([
            'patient_full_name' => 'Alice Smith',
            'email' => 'alice@example.com',
            'patient_phone' => '+639171234567',
            'patient_date_of_birth' => now()->subYears(25)->toDateString(),
        ]);

        $doctor = Doctor::create([
            'doctor_name' => 'Dr. Grace',
            'doctor_specialty' => 'Cardiology',
            'doctor_fee' => '0.00',
        ]);

        $appointment = Appointment::create([
            'patient_id' => $patient->id,
            'doctor_id' => $doctor->id,
            'consultation_date' => now()->addDay()->format('Y-m-d H:i:s'),
            'diagnosis_notes' => 'Initial consult',
            'status' => 'pending',
        ]);

        $response = $this->from('/appointments/' . $appointment->id . '/edit')
            ->put('/appointments/' . $appointment->id, [
                'status' => 'confirmed',
                'diagnosis_notes' => 'Should fail validation',
            ]);

        $response->assertSessionHasErrors('status');
    }
}
