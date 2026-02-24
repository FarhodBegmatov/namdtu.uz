<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CollectionResource;
use App\Models\Project; 
use App\Services\Collection\CollectionService;
use Illuminate\Http\Request;

class CollectionController extends Controller
{
    protected $collectionService;

    public function __construct(CollectionService $collectionService)
    {
        $this->collectionService = $collectionService;
    }

    /**
     * GET /api/collections
     * List all collections of the current project.
     */
    public function index(Request $request)
    {
        // Use middleware-resolved project if available, or fetch from header (fallback)
        $project = $request->attributes->get('project');

        // Robust fallback just in case called outside middleware (unlikely given routes)
        if (!$project) {
            // This normally shouldn't happen if routes are correct
            return response()->json(['message' => 'Project context missing'], 400);
        }

        $collections = $this->collectionService->getProjectCollections($project);

        return CollectionResource::collection($collections);
    }

    /**
     * GET /api/collections/{slug}
     * Get a single collection with schema fields.
     */
    public function show(Request $request, string $slug)
    {
        $project = $request->attributes->get('project');

        $collection = $this->collectionService->findCollectionBySlug($project, $slug);

        if (!$collection) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        return new CollectionResource($collection);
    }
}
