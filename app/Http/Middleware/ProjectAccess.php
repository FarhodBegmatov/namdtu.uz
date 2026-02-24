<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Services\Project\ProjectService;

class ProjectAccess
{
    protected $projectService;

    public function __construct(ProjectService $projectService)
    {
        $this->projectService = $projectService;
    }

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $project = null;
        $uuid = $request->header('project-id');

        // 1. Try Header (UUID)
        if ($uuid) {
            $project = $this->projectService->findProjectByUuid($uuid);
        }

        // 2. Try Route Parameter
        if (!$project && $request->route('project')) {
            $routeProject = $request->route('project');
            if ($routeProject instanceof \App\Models\Project) {
                $project = $routeProject;
            } elseif (is_numeric($routeProject)) {
                $project = \App\Models\Project::find($routeProject);
            }
        }

        if (!$project) {
            return response()->json(['message' => 'Project context missing (Header or URL).'], 400);
        }

        if (!$project->public_api) {
            $user = auth()->user();

            \Log::info("ProjectAccess check", [
                'user_found' => !!$user,
                'user_id' => optional($user)->id,
                'project_id' => $project->id,
                'uuid_header' => $uuid ?? 'via-route'
            ]);

            if (!$user) {
                return response()->json(['message' => 'Unauthenticated.'], 401);
            }

            // Temporarily bypass for User 1 (Admin) or check relationship
            if ($user->id !== 1 && !$user->projects()->where('projects.id', $project->id)->exists()) {
                \Log::warning("Unauthorized project access attempt", [
                    'user_id' => $user->id,
                    'project_id' => $project->id,
                    'uuid' => $uuid ?? 'via-route'
                ]);
                return response()->json(['message' => 'Unauthorized access to project.'], 403);
            }
        }

        $request->attributes->set('project', $project);

        return $next($request);
    }
}
