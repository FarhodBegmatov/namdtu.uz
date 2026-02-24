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
            $table->renameColumn('url_legacy', 'url');
            $table->dropForeign(['menu_id']);
            $table->dropColumn(['url_uz', 'url_ru', 'url_en', 'menu_id']);
            $table->string('menu')->default('main');
        });
    }
};
