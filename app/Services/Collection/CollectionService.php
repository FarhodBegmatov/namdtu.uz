<?php

namespace App\Services\Collection;

use App\Models\Project;
use App\Repositories\Contracts\CollectionRepositoryInterface;

class CollectionService
{
    protected $repository;

    public function __construct(CollectionRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getProjectCollections(Project $project)
    {
        return $this->repository->getByProject($project);
    }

    public function findCollectionBySlug(Project $project, string $slug)
    {
        return $this->repository->findBySlug($project, $slug);
    }
}
