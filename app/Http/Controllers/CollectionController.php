<?php

namespace App\Http\Controllers;

use App\Models\Collection;
use App\Models\CollectionTemplate;
use App\Models\Project;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;

class CollectionController extends Controller
{
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, Project $project)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::notIn(['collections', 'files']),
                Rule::unique('collections')->where(function ($query) use ($project) {
                    return $query->where('project_id', $project->id)
                        ->whereNull('deleted_at');
                }),
            ],
            'template_id' => 'nullable|integer|exists:collection_templates,id',
            'is_singleton' => 'sometimes|boolean',
            'parent_id' => 'nullable|integer|exists:collections,id',
        ]);

        $collection = $project->collections()->create([
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'is_singleton' => $validated['is_singleton'] ?? false,
            'parent_id' => $validated['parent_id'] ?? null,
        ]);

        $collection->update([
            'order' => $collection->id,
        ]);

        if (!empty($validated['template_id'])) {
            $template = CollectionTemplate::with('fields')->find($validated['template_id']);

            if ($template) {
                foreach ($template->fields as $field) {
                    $collection->fields()->create([
                        'type' => $field->type,
                        'label' => $field->label,
                        'name' => $field->name,
                        'description' => $field->description,
                        'placeholder' => $field->placeholder,
                        'options' => $field->options,
                        'validations' => $field->validations,
                        'project_id' => $project->id,
                        'order' => $field->order,
                    ]);
                }
            }
        }

        return back()->with('success', 'Collection created successfully.');
    }


    /**
     * Display the specified resource.
     */
    public function show(Project $project, Collection $collection)
    {
        // For singleton collections, if an entry already exists, redirect straight to its edit page
        if ($collection->is_singleton) {
            $existingEntry = $collection->contentEntries()->latest('created_at')->first();
            if ($existingEntry) {
                return redirect()->route('projects.collections.content.edit', [
                    'project' => $project->id,
                    'collection' => $collection->id,
                    'contentEntry' => $existingEntry->id,
                ]);
            } else {
                return redirect()->route('projects.collections.content.create', [
                    'project' => $project->id,
                    'collection' => $collection->id,
                ]);
            }
        }

        return Inertia::render('Collections/Show', [
            'project' => $project->load('collections'),
            'collection' => $collection->load('fields')
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Project $project, Collection $collection)
    {
        return Inertia::render('Collections/Edit', [
            'project' => $project->load('collections'),
            'collection' => $collection->load('fields')
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Project $project, Collection $collection)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::notIn(['collections', 'files']),
                Rule::unique('collections')->ignore($collection->id)->where(function ($query) use ($project) {
                    return $query->where('project_id', $project->id)
                        ->whereNull('deleted_at');
                }),
            ],
            'parent_id' => 'nullable|integer|exists:collections,id',
            'template_id' => 'nullable|integer|exists:collection_templates,id',
        ]);

        $collection->update([
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'parent_id' => $validated['parent_id'] ?? null,
        ]);

        if (!empty($validated['template_id'])) {
            $template = CollectionTemplate::with('fields')->find($validated['template_id']);

            if ($template) {
                // Get max order to append new fields at the end
                $maxOrder = $collection->fields()->max('order') ?? 0;

                foreach ($template->fields as $field) {
                    // Check if field with this name already exists to avoid duplicates
                    if (!$collection->fields()->where('name', $field->name)->exists()) {
                        $maxOrder++;
                        $collection->fields()->create([
                            'type' => $field->type,
                            'label' => $field->label,
                            'name' => $field->name,
                            'description' => $field->description,
                            'placeholder' => $field->placeholder,
                            'options' => $field->options,
                            'validations' => $field->validations,
                            'project_id' => $project->id,
                            'order' => $maxOrder,
                        ]);
                    }
                }
            }
        }

        return back()->with('success', 'Collection updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Project $project, Collection $collection)
    {
        $request->validate([
            'slug' => [
                'required',
                'string',
                function ($attribute, $value, $fail) use ($collection) {
                    if ($value !== $collection->slug) {
                        $fail('The collection slug does not match.');
                    }
                }
            ],
        ]);

        $collection->contentEntries()->forceDelete();
        $collection->fields()->forceDelete();
        $collection->forceDelete();

        return redirect()->route('projects.show', $project)
            ->with('success', 'Collection deleted successfully.');
    }

    /**
     * Reorder collections within a project.
     */
    public function reorder(Request $request, Project $project)
    {
        $validated = $request->validate([
            'collections' => 'required|array',
            'collections.*.id' => 'required|exists:collections,id',
            'collections.*.order' => 'required|integer|min:0',
            'collections.*.parent_id' => 'nullable|integer|exists:collections,id',
        ]);

        foreach ($validated['collections'] as $item) {
            $collection = $project->collections()->find($item['id']);
            if ($collection) {
                $collection->update([
                    'order' => $item['order'],
                    'parent_id' => $item['parent_id'] ?? null,
                ]);
            }
        }

        return back();
    }
}
