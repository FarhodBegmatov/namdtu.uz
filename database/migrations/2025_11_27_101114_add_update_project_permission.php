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
        $permission = \Spatie\Permission\Models\Permission::firstOrCreate(
            ['name' => 'update_project'],
            ['guard_name' => 'web', 'created_at' => now(), 'updated_at' => now()]
        );

        // Assign this permission to admin role if it exists
        $adminRole = \Spatie\Permission\Models\Role::where('name', 'admin')->first();
        if ($adminRole) {
            $adminRole->givePermissionTo('update_project');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove the permission if needed
        \Spatie\Permission\Models\Permission::where('name', 'update_project')->delete();
    }
};
