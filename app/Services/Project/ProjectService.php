<?php

namespace App\Services\Project;

use App\Repositories\Contracts\ProjectRepositoryInterface;

class ProjectService
{
    protected $repository;

    public function __construct(ProjectRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function findProjectByUuid(string $uuid)
    {
        return $this->repository->findByUuid($uuid);
    }
}
