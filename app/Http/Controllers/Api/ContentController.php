<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Collection;
use App\Models\Project;
use App\Services\Content\ContentService;
use App\Http\Requests\ContentRequest;
use App\Http\Resources\ContentEntryResource;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    protected $contentService;

    public function __construct(ContentService $contentService)
    {
        $this->contentService = $contentService;
    }

    /**
     * List published content entries for a collection.
     * Route: GET /api/{collection}
     */
    public function index(Request $request, Project $project, string $collection)
    {
        $collectionModel = Collection::where('project_id', $project->id)
            ->where('slug', $collection)
            ->first();

        if (!$collectionModel) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        $filters = [
            'state' => $request->query('state'),
            'locale' => $request->query('locale'),
            'exclude' => $request->query('exclude'),
            'where' => $request->query('where'),
        ];

        $sort = $request->query('sort');
        if (!$sort) {
            $sort = 'created_at:desc';
        }

        $result = $this->contentService->getEntries(
            $collectionModel,
            $filters,
            [
                'paginate' => $request->query('paginate'),
                'limit' => $request->query('limit'),
                'offset' => $request->query('offset'),
            ],
            ['sort' => $sort]
        );

        if ($collectionModel->is_singleton) {
            return new ContentEntryResource($result);
        }

        if ($request->has('count')) {
            return response()->json(['count' => $result instanceof \Illuminate\Pagination\LengthAwarePaginator ? $result->total() : $result->count()]);
        }

        return ContentEntryResource::collection($result);
    }

    /**
     * Display a single content entry by UUID
     * Route: GET /api/{collection}/{uuid}
     */
    public function show(Request $request, string $collection, string $uuid)
    {
        $project = $request->attributes->get('project');

        $collectionModel = Collection::where('project_id', $project->id)
            ->where('slug', $collection)
            ->first();

        if (!$collectionModel) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        $filters = [
            'state' => $request->query('state'),
            'locale' => $request->query('locale'),
            'exclude' => $request->query('exclude'),
        ];

        $entry = $this->contentService->findEntry($collectionModel, $uuid, $filters);

        if (!$entry) {
            return response()->json(['message' => 'Content not found.'], 404);
        }

        return new ContentEntryResource($entry);
    }

    /**
     * Create a new content entry within a collection
     * Route: POST /api/{collection}
     */
    public function store(ContentRequest $request, string $collection)
    {
        $this->ensureAbility('create');
        $project = $request->attributes->get('project');

        $collectionModel = Collection::where('project_id', $project->id)
            ->where('slug', $collection)
            ->with('fields')
            ->first();

        if (!$collectionModel) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        if ($collectionModel->is_singleton) {
            $existing = $collectionModel->contentEntries()
                ->when($request->filled('locale'), fn($q) => $q->where('locale', $request->input('locale')))
                ->exists();
            if ($existing) {
                return response()->json(['message' => 'This collection is a singleton and already has an entry.'], 422);
            }
        }

        $entry = $this->contentService->createEntry(
            $project,
            $collectionModel,
            $request->input('data', []),
            $request->input('locale'),
            $request->input('status', 'draft')
        );

        return (new ContentEntryResource($entry))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update an existing content entry
     * Route: PUT/PATCH /api/{collection}/{uuid}
     */
    public function update(ContentRequest $request, string $collection, string $uuid)
    {
        $this->ensureAbility('update');
        $project = $request->attributes->get('project');

        $collectionModel = Collection::where('project_id', $project->id)
            ->where('slug', $collection)
            ->with('fields')
            ->first();

        if (!$collectionModel) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        $entry = $collectionModel->contentEntries()->where('uuid', $uuid)->first();
        if (!$entry) {
            return response()->json(['message' => 'Content not found.'], 404);
        }

        $request->route()->setParameter('contentEntry', $entry);

        $updatedEntry = $this->contentService->updateEntry(
            $entry,
            $collectionModel,
            $request->input('data', []),
            $request->input('locale'),
            $request->input('status', $entry->status),
            $request->isMethod('put')
        );

        return new ContentEntryResource($updatedEntry);
    }

    /**
     * Delete a content entry
     * Route: DELETE /api/{collection}/{uuid}
     */
    public function destroy(Request $request, string $collection, string $uuid)
    {
        $this->ensureAbility('delete');
        $project = $request->attributes->get('project');

        $collectionModel = Collection::where('project_id', $project->id)
            ->where('slug', $collection)
            ->first();

        if (!$collectionModel) {
            return response()->json(['message' => 'Collection not found.'], 404);
        }

        $entry = $collectionModel->contentEntries()->where('uuid', $uuid)->first();
        if (!$entry) {
            $entry = $collectionModel->contentEntries()->withTrashed()->where('uuid', $uuid)->first();
        }

        if (!$entry) {
            return response()->json(['message' => 'Content not found.'], 404);
        }

        $this->contentService->deleteEntry($entry, $request->boolean('force'));

        return response()->json(['message' => 'Content deleted.'], 200);
    }

    private function ensureAbility(string $ability)
    {
        if (!auth('sanctum')->user() || !auth('sanctum')->user()->tokenCan($ability)) {
            abort(response()->json(['message' => 'API token doesn\'t have the right abilities!'], 403));
        }
    }
}
