<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ConsultationHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get('/consultations/history')->assertRedirect('/login');
    }

    public function test_authenticated_users_can_visit_consultation_history(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/consultations/history')->assertOk();
    }
}
