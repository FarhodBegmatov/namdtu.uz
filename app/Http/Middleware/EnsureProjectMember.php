<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Project;

class EnsureProjectMember
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Get the 'project' route parameter (could be id or model)
        $projectParam = $request->route('project');

        // Resolve project model if only id is provided
        if (is_string($projectParam) || is_int($projectParam)) {
            $project = Project::find($projectParam);
            if (!$project) {
                abort(404, 'Project not found.');
            }
        } else {
            $project = $projectParam;
        }

        // If no project parameter, just continue
        if (!$project) {
            return $next($request);
        }

        Log::info('Project Access Check', [
            'user_id' => $user->id,
            'project_id' => $project->id,
            'has_access_all' => $user->can('access_all_projects'),
            'is_member' => $user->projects()->where('projects.id', $project->id)->exists(),
        ]);

        // Allow if the user is super admin, has permission, or belongs to the project
        if (
            $user->hasRole('super_admin') ||
            $user->can('access_all_projects') ||
            $user->projects()->where('projects.id', $project->id)->exists()
        ) {
            return $next($request);
        }

        abort(403, 'You do not have permission to access this project.');
    }
}
