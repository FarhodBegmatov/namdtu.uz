<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Consolidated into 2025_11_27_100302_create_navigation_items_table.php and menus migration
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop the foreign key constraint
        try {
            Schema::table('navigation_items', function (Blueprint $table) {
                $table->dropForeign(['menu_id']);
            });
        } catch (\Exception $e) {
            // ignore
        }
    }
};
