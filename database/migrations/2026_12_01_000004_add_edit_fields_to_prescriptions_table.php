<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('prescriptions', function (Blueprint $table) {
            $table->string('prescribe_frequency')->nullable();
            $table->string('prescribe_duration')->nullable();
            $table->text('prescribe_instructions')->nullable();
            $table->text('notes')->nullable();
            $table->enum('status', ['completed', 'pending', 'cancelled'])->default('pending');
        });
    }

    public function down(): void
    {
        Schema::table('prescriptions', function (Blueprint $table) {
            $table->dropColumn([
                'prescribe_frequency',
                'prescribe_duration',
                'prescribe_instructions',
                'notes',
                'status',
            ]);
        });
    }
};
