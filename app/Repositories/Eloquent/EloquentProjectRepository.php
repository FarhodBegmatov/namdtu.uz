<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\ProjectRepositoryInterface;
use App\Models\Project;

class EloquentProjectRepository extends BaseRepository implements ProjectRepositoryInterface
{
    public function __construct(Project $model)
    {
        parent::__construct($model);
    }

    public function findByUuid(string $uuid): ?Project
    {
        return $this->newQuery()->where('uuid', $uuid)->first();
    }
}
