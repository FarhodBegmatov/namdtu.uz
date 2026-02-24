<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Menu;
use Illuminate\Database\Seeder;

class ProjectAndMenuSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create a default project if it doesn't exist
        $project = Project::firstOrCreate(
            ['name' => 'Default Project'],
            [
                'name' => 'Default Project',
                'description' => 'Default project for navigation',
            ]
        );

        // Create a default menu for the project
        Menu::firstOrCreate(
            ['key' => 'main', 'project_id' => $project->id],
            [
                'name' => 'Asosiy menyu',
                'key' => 'main',
                'description' => 'Asosiy navigatsiya menyusi',
                'is_active' => true,
                'project_id' => $project->id,
            ]
        );
    }
}
