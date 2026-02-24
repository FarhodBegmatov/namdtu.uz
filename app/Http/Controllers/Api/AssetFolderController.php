<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AssetFolder;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AssetFolderController extends Controller
{
    private function ensureAbility(string $ability)
    {
        if (!auth('sanctum')->user() || !auth('sanctum')->user()->tokenCan($ability)) {
            abort(response()->json(['message' => 'API token doesn\'t have the right abilities!'], 403));
        }
    }

    public function index(Request $request, Project $project)
    {
        $this->ensureAbility('read');

        $parentId = $request->query('parent_id');

        $query = $project->assetFolders();

        if ($request->query('all')) {
            // No additional filter needed
        } elseif ($parentId) {
            $query->where('parent_id', $parentId);
        } else {
            $query->whereNull('parent_id');
        }

        return response()->json([
            'data' => $query->get()
        ]);
    }

    public function store(Request $request, Project $project)
    {
        $this->ensureAbility('create');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'parent_id' => 'nullable|exists:asset_folders,id' // Basic validation, should check if parent belongs to project too
        ]);

        if (!empty($validated['parent_id'])) {
            $parent = AssetFolder::where('project_id', $project->id)->find($validated['parent_id']);
            if (!$parent) {
                return response()->json(['error' => 'Parent folder not found in this project'], 404);
            }
        }

        $folder = $project->assetFolders()->create([
            'name' => $validated['name'],
            'parent_id' => $validated['parent_id'] ?? null,
            'created_by' => auth('sanctum')->id(),
            'updated_by' => auth('sanctum')->id(),
        ]);

        return response()->json(['data' => $folder], 201);
    }

    public function update(Request $request, Project $project, string $folderId)
    {
        $this->ensureAbility('update');

        $folder = $project->assetFolders()->findOrFail($folderId);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'parent_id' => 'nullable|exists:asset_folders,id'
        ]);

        if (!empty($validated['parent_id'])) {
            $parent = AssetFolder::where('project_id', $project->id)->find($validated['parent_id']);
            if (!$parent) {
                return response()->json(['error' => 'Parent folder not found in this project'], 404);
            }
        }

        $folder->update([
            'name' => $validated['name'],
            'parent_id' => $validated['parent_id'] ?? $folder->parent_id,
            'updated_by' => auth('sanctum')->id(),
        ]);

        return response()->json(['data' => $folder]);
    }

    public function destroy(Request $request, Project $project, string $folderId)
    {
        $this->ensureAbility('delete');

        $folder = AssetFolder::where('project_id', $project->id)->where('id', $folderId)->first();

        if (!$folder) {
            return response()->json(['error' => 'Folder not found'], 404);
        }

        $folder->delete();

        return response()->json(['success' => true, 'message' => 'Folder deleted']);
    }
}