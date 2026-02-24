<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\CollectionRepositoryInterface;
use App\Models\Collection;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

class EloquentCollectionRepository extends BaseRepository implements CollectionRepositoryInterface
{
    public function __construct(Collection $model)
    {
        parent::__construct($model);
    }

    public function getByProject(Project $project): EloquentCollection
    {
        return $this->newQuery()
            ->where('project_id', $project->id)
            ->orderBy('order')
            ->get();
    }

    public function findBySlug(Project $project, string $slug): ?Collection
    {
        return $this->newQuery()
            ->with('fields')
            ->where('project_id', $project->id)
            ->where('slug', $slug)
            ->first();
    }
}
