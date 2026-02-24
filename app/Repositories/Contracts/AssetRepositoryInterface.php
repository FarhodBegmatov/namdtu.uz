<?php

namespace App\Repositories\Contracts;

use App\Models\Project;
use App\Models\Asset;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

interface AssetRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Get assets with filters
     *
     * @param Project $project
     * @param array $filters (search, type, date_filter)
     * @param array $pagination (per_page)
     * @param array $sorting (sort)
     * @return LengthAwarePaginator|EloquentCollection
     */
    public function getAssets(Project $project, array $filters = [], array $pagination = [], array $sorting = []): LengthAwarePaginator|EloquentCollection;

    /**
     * Find asset by identifier (ID or UUID)
     *
     * @param Project $project
     * @param string|int $identifier
     * @return Asset|null
     */
    public function findByIdentifier(Project $project, string|int $identifier): ?Asset;

    public function findByFilename(Project $project, string $filename): ?Asset;
}
