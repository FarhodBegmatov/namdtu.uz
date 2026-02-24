<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\MenuRepositoryInterface;
use App\Models\Menu;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

class EloquentMenuRepository extends BaseRepository implements MenuRepositoryInterface
{
    public function __construct(Menu $model)
    {
        parent::__construct($model);
    }

    public function getByProject(Project $project): EloquentCollection
    {
        return $this->newQuery()
            ->where('project_id', $project->id)
            ->orderBy('created_at')
            ->get();
    }

    public function findByKey(Project $project, string $key): ?Menu
    {
        return $this->newQuery()
            ->where('project_id', $project->id)
            ->where('key', $key)
            ->first();
    }
}
