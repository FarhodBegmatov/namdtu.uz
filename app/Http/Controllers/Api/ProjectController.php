<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    /**
     * Show project details.
     * Route: GET /api/
     */
    public function show(Request $request)
    {
        if (!auth('sanctum')->user()->tokenCan('read')) {
            abort(403, 'Unauthorized access.');
        }

        $project = $request->attributes->get('project');

        // No need to call service to re-fetch if middleware already did it.
        // But if we strictly needed to use Service, we would use it in Middleware.

        return new ProjectResource($project);
    }
}