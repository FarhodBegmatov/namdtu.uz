<?php

namespace App\Repositories\Contracts;

use App\Models\Collection;
use App\Models\ContentEntry;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

interface ContentRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Get content entries based on complex filters
     *
     * @param Collection $collectionModel
     * @param array $filters (state, locale, where, exclude, etc.)
     * @param array $pagination (paginate, limit, offset)
     * @param array $sorting (sort)
     * @return LengthAwarePaginator|EloquentCollection|ContentEntry
     */
    public function getEntries(Collection $collectionModel, array $filters = [], array $pagination = [], array $sorting = []): LengthAwarePaginator|EloquentCollection|ContentEntry;

    /**
     * Find a single entry by UUID within a collection
     *
     * @param Collection $collectionModel
     * @param string $uuid
     * @param array $filters (state, locale, exclude)
     * @return ContentEntry|null
     */
    public function findByUuid(Collection $collectionModel, string $uuid, array $filters = []): ?ContentEntry;
}
