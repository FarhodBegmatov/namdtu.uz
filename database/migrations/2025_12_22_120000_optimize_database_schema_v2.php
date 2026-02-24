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
        // Consolidated into original create migrations
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('assets', function (Blueprint $table) {
            $table->dropIndex(['filename']);
            $table->dropIndex(['original_filename']);
        });

        Schema::table('navigation_items', function (Blueprint $table) {
            $table->dropIndex(['is_active']);
        });

        Schema::table('content_entries', function (Blueprint $table) {
            $table->dropIndex(['published_at']);
        });
    }
};
