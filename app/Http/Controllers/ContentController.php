<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Project;
use App\Models\Collection;
use App\Models\ContentEntry;
use Illuminate\Http\Request;
use App\Http\Requests\ContentRequest;
use App\Http\Controllers\Controller;
use App\Services\Content\ContentService;
use App\Repositories\Contracts\ContentRepositoryInterface;
use App\Models\ContentFieldValue;
use Illuminate\Support\Facades\Storage;

class ContentController extends Controller
{
    protected $contentService;
    protected $contentRepository;

    public function __construct(
        ContentService $contentService,
        ContentRepositoryInterface $contentRepository
    ) {
        $this->contentService = $contentService;
        $this->contentRepository = $contentRepository;
    }

    public function create(Project $project, Collection $collection)
    {
        // If collection is singleton and already has an entry, redirect to edit page of that entry
        if ($collection->is_singleton) {
            $existingEntry = $collection->contentEntries()->latest('created_at')->first();
            if ($existingEntry) {
                return redirect()->route('projects.collections.content.edit', [
                    'project' => $project->id,
                    'collection' => $collection->id,
                    'contentEntry' => $existingEntry->id,
                ]);
            }
        }

        return Inertia::render('Collections/Show', [
            'project' => $project->load('collections'),
            'collection' => $collection->load('fields')
        ]);
    }

    public function store(Project $project, Collection $collection, ContentRequest $request)
    {
        // Use ContentService to create entry
        $status = $request->input('status', 'draft');
        $locale = $request->input('locale', $project->default_locale);
        $data = $request->input('data', []);

        $contentEntry = $this->contentService->createEntry(
            $project,
            $collection,
            $data,
            $locale,
            $status
        );

        // Dispatch event
        event(new \App\Events\ContentEvent('content.created', $project, $contentEntry));

        return response()->json([
            'message' => 'Content ' . ($contentEntry->status === 'published' ? 'published' : 'saved') . ' successfully',
            'entry_id' => $contentEntry->id
        ]);
    }

    public function edit(Project $project, Collection $collection, ContentEntry $contentEntry)
    {
        // Make sure the content entry belongs to this project and collection
        if ($contentEntry->project_id !== $project->id || $contentEntry->collection_id !== $collection->id) {
            abort(404);
        }

        $collection = $collection->load('fields');

        $contentEntry->load([
            'fieldValues.mediaRelations.asset.metadata',
            'creator',
            'updater'
        ]);

        // Format field values into a usable structure for the frontend
        $formattedData = [];
        foreach ($contentEntry->fieldValues as $fieldValue) {
            $field = $collection->fields->first(function ($field) use ($fieldValue) {
                return $field->id === $fieldValue->field_id;
            });

            if (!$field) {
                continue;
            }

            $value = null;

            // Get the value based on field type
            switch ($fieldValue->field_type) {
                case 'number':
                    $value = $fieldValue->number_value;
                    break;
                case 'boolean':
                    $value = $fieldValue->boolean_value;
                    break;
                case 'date':
                    if (isset($field->options['mode']) && $field->options['mode'] === 'range') {
                        if (isset($field->options['includeTime']) && $field->options['includeTime']) {
                            $value = $fieldValue->datetime_value . ' - ' . $fieldValue->datetime_value_end;
                        } else {
                            $value = $fieldValue->date_value . ' - ' . $fieldValue->date_value_end;
                        }
                    } else {
                        if (isset($field->options['includeTime']) && $field->options['includeTime']) {
                            $value = $fieldValue->datetime_value;
                        } else {
                            $value = $fieldValue->date_value;
                        }
                    }
                    break;
                case 'time':
                    $value = $fieldValue->text_value;
                    break;
                case 'enumeration':
                    // For enumeration fields, make sure we have an array
                    $value = $fieldValue->json_value;
                    if (is_null($value)) {
                        $value = $field->options['multiple'] ? [] : null;
                    }
                    if (is_string($value) && !empty($value)) {
                        try {
                            $value = json_decode($value, true);
                        } catch (\Exception $e) {
                            $value = [$value];
                        }
                    }
                    break;
                case 'json':
                    $value = $fieldValue->json_value;
                    break;
                case 'media':
                    // Get full asset data for each media relation
                    $assets = $fieldValue->mediaRelations->map(function ($relation) {
                        return $relation->asset;
                    })->filter()->values()->toArray();

                    $value = $assets;
                    break;
                case 'relation':
                    $value = $fieldValue->valueRelations->pluck('related_id')->toArray();
                    break;
                default:
                    $value = $fieldValue->text_value;
            }

            // Handle repeatable fields
            if (isset($field->options['repeatable']) && $field->options['repeatable']) {
                if (!isset($formattedData[$field->name])) {
                    $formattedData[$field->name] = [];
                }
                $formattedData[$field->name][] = ['value' => $value];
            } else {
                $formattedData[$field->name] = $value;
            }
        }

        return Inertia::render('Collections/Show', [
            'project' => $project->load('collections'),
            'collection' => $collection,
            'contentEntry' => $contentEntry,
            'formData' => $formattedData,
            'isEditMode' => true
        ]);
    }

    public function update(ContentRequest $request, Project $project, Collection $collection, ContentEntry $contentEntry)
    {
        // Make sure the content entry belongs to this project and collection
        if ($contentEntry->project_id !== $project->id || $contentEntry->collection_id !== $collection->id) {
            abort(404);
        }

        $originalStatus = $contentEntry->status;
        $status = $request->input('status', $originalStatus);
        $locale = $request->input('locale', $project->default_locale);
        $data = $request->input('data', []);

        // Use ContentService
        $this->contentService->updateEntry(
            $contentEntry,
            $collection,
            $data,
            $locale,
            $status,
            false // isPut (Patch logic)
        );

        // Events
        if ($originalStatus !== $status) {
            if ($status === 'published') {
                event(new \App\Events\ContentEvent('content.published', $project, $contentEntry));
            } elseif ($originalStatus === 'published' && $status !== 'published') {
                event(new \App\Events\ContentEvent('content.unpublished', $project, $contentEntry));
            }
        } else {
            event(new \App\Events\ContentEvent('content.updated', $project, $contentEntry));
        }

        return response()->json([
            'message' => 'Content ' . ($status === 'published' ? 'published' : 'saved') . ' successfully',
            'entry_id' => $contentEntry->id
        ]);
    }

    public function getRelationCollection(Project $project, Collection $collection)
    {
        return $collection->load('fields');
    }

    public function destroy(Project $project, Collection $collection, ContentEntry $contentEntry)
    {
        if ($contentEntry->project_id !== $project->id || $contentEntry->collection_id !== $collection->id) {
            abort(404);
        }

        event(new \App\Events\ContentEvent('content.trashed', $project, $contentEntry));

        // Use ContentService
        $this->contentService->deleteEntry($contentEntry, false);

        return response()->json([
            'message' => 'Content moved to trash successfully',
        ]);
    }

    public function forceDestroy(Project $project, Collection $collection, ContentEntry $contentEntry)
    {
        if ($contentEntry->project_id !== $project->id || $contentEntry->collection_id !== $collection->id) {
            abort(404);
        }

        event(new \App\Events\ContentEvent('content.deleted', $project, $contentEntry));

        // Use ContentService
        $this->contentService->deleteEntry($contentEntry, true);

        return response()->json([
            'message' => 'Content permanently deleted successfully',
        ]);
    }

    public function search(Request $request, Project $project, Collection $collection)
    {
        $status = $request->input('filter_status');
        if ($status === 'trashed') {
            $filters['state'] = 'trashed';
        } elseif ($status === 'draft') {
            $filters['state'] = 'only_draft';
        } elseif ($status === 'all') {
            $filters['state'] = 'all';
        } else {
            $filters['state'] = 'published';
        }

        if ($request->has('search')) {
            $filters['search'] = $request->input('search');
        }

        // Map other filters
        foreach ($request->all() as $key => $value) {
            if (strpos($key, 'filter_') === 0 && $value) {
                $field = str_replace('filter_', '', $key);
                if ($field === 'status' && $value === 'trashed')
                    continue;
                $filters['where'][$field] = $value; // Repository supports 'where' array
            }
            if (in_array($key, ['created_at_from', 'created_at_to', 'updated_at_from', 'updated_at_to'])) {
                $filters[$key] = $value;
            }
        }

        $pagination = [
            'paginate' => $request->input('per_page', 10),
        ];

        $sort = $request->input('sort');
        $direction = $request->input('direction', 'desc');

        if (!$sort) {
            $sort = 'created_at';
            $direction = 'desc';
        }

        $sorting = [
            'sort' => "{$sort}:{$direction}"
        ];

        // Call repository
        $contentEntries = $this->contentRepository->getEntries($collection, $filters, $pagination, $sorting);

        // Transform the result to include field values (The formatting logic!)
        // The original controller did `transform` on the collection to inject dynamic fields.
        // Repository returns Paginator.
        // I need to apply the SAME formatting logic here.
        // This logic is complex (fetching FieldValues, grouping by entry, injecting into entry object).
        // I should extract this to `ContentService::loadFieldValues($entries, $collection)`?
        // Yes, that would be cleaner.

        // I will temporarily duplicate the logic or inline it, but using Service is better.
        // I will add `attachFieldValues` method to `ContentService` next.
        // For now, I'll inline the logic to match original Controller but cleaned up.

        return $this->attachFieldValuesToEntries($contentEntries, $project, $collection);
    }

    public function find(Request $request, Project $project, Collection $collection)
    {
        $ids = $request->input('ids');
        if (empty($ids))
            return [];
        if (!is_array($ids))
            $ids = explode(',', (string) $ids);

        // Use Repository or direct search? 
        // Repository `findByUuid` handles single.
        // We need simpler `whereIn('id', $ids)`.
        // BaseRepo uses `find` (by ID).
        // Or `getEntries` with `where`?

        // Direct model usage for simple retrieval is fine if Service doesn't support bulk find.
        // But for consistency let's use Repo if possible.
        // I'll stick to logic similar to `search` but filtered by IDs.
        // Or just keep it as is since it's a specific relational lookup.

        $entries = ContentEntry::where('project_id', $project->id)
            ->where('collection_id', $collection->id)
            ->whereIn('id', $ids)
            ->with(['creator', 'updater'])
            ->get();

        // Attach field values (same logic as search)
        // ... (Logic shared with search)
        // I really should make a helper `attachFieldValues`.

        return $this->attachFieldValuesToEntries($entries, $project, $collection);
    }

    // Helper to keep Controller cleaner (and DRY within Controller)
    private function attachFieldValuesToEntries($entries, $project, $collection)
    {
        if ($entries->isEmpty())
            return $entries;

        $entryIds = $entries->pluck('id')->toArray();
        $fieldValues = ContentFieldValue::where('project_id', $project->id)
            ->where('collection_id', $collection->id)
            ->whereIn('content_entry_id', $entryIds)
            ->with(['mediaRelations.asset.metadata', 'valueRelations'])
            ->get();

        $fieldValuesByEntry = [];
        foreach ($fieldValues as $fieldValue) {
            $entryId = $fieldValue->content_entry_id;
            $fieldId = $fieldValue->field_id;

            if (!isset($fieldValuesByEntry[$entryId]))
                $fieldValuesByEntry[$entryId] = [];

            $field = $collection->fields->firstWhere('id', $fieldId);
            if (!$field)
                continue;

            $value = $this->extractValueFromField($fieldValue, $field, $project);

            if (isset($field->options['repeatable']) && $field->options['repeatable']) {
                $fieldValuesByEntry[$entryId][$field->name][] = $value;
            } else {
                $fieldValuesByEntry[$entryId][$field->name] = $value;
            }
        }

        $collectionToTransform = ($entries instanceof \Illuminate\Pagination\LengthAwarePaginator)
            ? $entries->getCollection()
            : $entries;

        $collectionToTransform->transform(function ($entry) use ($fieldValuesByEntry) {
            if (isset($fieldValuesByEntry[$entry->id])) {
                foreach ($fieldValuesByEntry[$entry->id] as $fieldName => $value) {
                    $entry->{$fieldName} = $value;
                }
            }
            return $entry;
        });

        return $entries;
    }

    private function extractValueFromField($fieldValue, $field, $project)
    {
        switch ($fieldValue->field_type) {
            case 'number':
                return $fieldValue->number_value;
            case 'boolean':
                return $fieldValue->boolean_value;
            case 'date':
                if (($field->options['mode'] ?? '') === 'range') {
                    if ($field->options['includeTime'] ?? false) {
                        return $fieldValue->datetime_value . ' - ' . $fieldValue->datetime_value_end;
                    }
                    return $fieldValue->date_value . ' - ' . $fieldValue->date_value_end;
                }
                return ($field->options['includeTime'] ?? false) ? $fieldValue->datetime_value : $fieldValue->date_value;
            case 'time':
                return $fieldValue->text_value;
            case 'enumeration':
                $value = $fieldValue->json_value;
                if (is_null($value))
                    $value = ($field->options['multiple'] ?? false) ? [] : null;
                if (is_string($value) && !empty($value)) {
                    try {
                        $value = json_decode($value, true);
                    } catch (\Exception $e) {
                        $value = [$value];
                    }
                }
                return $value;
            case 'json':
                return $fieldValue->json_value;
            case 'media':
                return $fieldValue->mediaRelations->map(function ($relation) {
                    return $relation->asset;
                })->filter()->values()->toArray();
            case 'relation':
                return $fieldValue->valueRelations->pluck('related_id')->toArray();
            default:
                return $fieldValue->text_value;
        }
    }
}
