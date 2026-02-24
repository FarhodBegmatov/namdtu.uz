<?php

namespace App\Repositories\Contracts;

use App\Models\Project;

interface ProjectRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Find project by UUID
     *
     * @param string $uuid
     * @return Project|null
     */
    public function findByUuid(string $uuid): ?Project;
}
