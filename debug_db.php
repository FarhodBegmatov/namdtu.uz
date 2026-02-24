<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$response = $app->make(Illuminate\Contracts\Http\Kernel::class)->handle(
    Illuminate\Http\Request::capture()
);

use App\Models\User;
use App\Models\Project;

echo "--- User-Project Mappings ---\n";
foreach (User::all() as $user) {
    echo "User [{$user->id}] {$user->email}:\n";
    foreach ($user->projects as $project) {
        echo "  - Project [{$project->id}] {$project->name} ({$project->uuid})\n";
    }
}

echo "\n--- All Projects ---\n";
foreach (Project::all() as $project) {
    echo "Project [{$project->id}] {$project->name} ({$project->uuid})\n";
}
