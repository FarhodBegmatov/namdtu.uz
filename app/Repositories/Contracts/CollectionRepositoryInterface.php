<?php

namespace App\Repositories\Contracts;

use App\Models\Collection;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

interface CollectionRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Get collections for a project
     *
     * @param Project $project
     * @return EloquentCollection
     */
    public function getByProject(Project $project): EloquentCollection;

    /**
     * Find collection by slug within project
     *
     * @param Project $project
     * @param string $slug
     * @return Collection|null
     */
    public function findBySlug(Project $project, string $slug): ?Collection;
}
