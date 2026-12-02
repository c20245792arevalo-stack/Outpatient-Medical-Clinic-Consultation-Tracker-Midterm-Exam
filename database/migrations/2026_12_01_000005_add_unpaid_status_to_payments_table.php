<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE payments MODIFY COLUMN payment_status ENUM('pending', 'paid', 'unpaid', 'cancelled') NOT NULL DEFAULT 'pending'");
        }

        if (Schema::hasTable('payments')) {
            Schema::table('payments', function ($table) {
                if (! Schema::hasColumn('payments', 'payment_method')) {
                    $table->string('payment_method')->nullable();
                }
                if (! Schema::hasColumn('payments', 'notes')) {
                    $table->text('notes')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("UPDATE payments SET payment_status = 'pending' WHERE payment_status = 'unpaid'");
            DB::statement("ALTER TABLE payments MODIFY COLUMN payment_status ENUM('pending', 'paid', 'cancelled') NOT NULL DEFAULT 'pending'");
        }

        if (Schema::hasTable('payments')) {
            Schema::table('payments', function ($table) {
                $table->dropColumn(['payment_method', 'notes']);
            });
        }
    }
};
