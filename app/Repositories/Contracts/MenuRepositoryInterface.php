<?php

namespace App\Repositories\Contracts;

use App\Models\Menu;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

interface MenuRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Get menus for a project
     *
     * @param Project $project
     * @return EloquentCollection
     */
    public function getByProject(Project $project): EloquentCollection;

    /**
     * Find menu by key within project
     *
     * @param Project $project
     * @param string $key
     * @return Menu|null
     */
    public function findByKey(Project $project, string $key): ?Menu;
}
