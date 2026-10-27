<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('appointments', function (Blueprint $table) {
        $table->id();

        $table->foreignId('patient_id')
            ->constrained()
            ->cascadeOnDelete('restrict');

        $table->foreignId('doctor_id')
            ->constrained()
            ->cascadeOnDelete('restrict');

        $table->dateTime('consultation_date');
        $table->text('diagnosis_notes')->nullable();

        $table->timestamps();

        $table->index([
            'doctor_id',
            'consultation_date'
        ]);
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
