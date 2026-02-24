<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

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
            $columns = [];

            if (Schema::hasColumn('navigation_items', '_lft')) {
                $columns[] = '_lft';
            }
            if (Schema::hasColumn('navigation_items', '_rgt')) {
                $columns[] = '_rgt';
            }
            if (Schema::hasColumn('navigation_items', 'parent_id')) {
                $columns[] = 'parent_id';
            }

            // Drop columns if any exist
            if (!empty($columns)) {
                $table->dropColumn($columns);
            }

            // Drop the composite index if it exists
            $indexName = 'navigation_items__lft__rgt_parent_id_index';
            $indexes = collect(DB::select('SHOW INDEXES FROM navigation_items'));

            if ($indexes->contains('Key_name', $indexName)) {
                $table->dropIndex($indexName);
            }
        });
    }
};
