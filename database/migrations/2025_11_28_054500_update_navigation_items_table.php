<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Consolidated into 2025_11_27_100302_create_navigation_items_table.php
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('navigation_items', function (Blueprint $table) {
            // Add back the old columns if they don't exist
            if (!Schema::hasColumn('navigation_items', 'url')) {
                $table->string('url')->after('url_uz')->nullable();
            }

            if (!Schema::hasColumn('navigation_items', 'menu')) {
                $table->string('menu')->default('main')->after('project_id');
            }

            // Copy data back to url column if url_uz exists
            if (Schema::hasColumn('navigation_items', 'url_uz')) {
                \DB::table('navigation_items')
                    ->update(['url' => \DB::raw('url_uz')]);
            }

            // Drop the new columns if they exist
            $columnsToDrop = [];
            if (Schema::hasColumn('navigation_items', 'url_uz')) {
                $columnsToDrop[] = 'url_uz';
            }
            if (Schema::hasColumn('navigation_items', 'url_ru')) {
                $columnsToDrop[] = 'url_ru';
            }
            if (Schema::hasColumn('navigation_items', 'url_en')) {
                $columnsToDrop[] = 'url_en';
            }
            if (Schema::hasColumn('navigation_items', 'menu_id')) {
                $columnsToDrop[] = 'menu_id';
            }

            if (!empty($columnsToDrop)) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};
