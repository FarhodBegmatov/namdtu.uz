<?php

namespace App\Repositories\Contracts;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

interface BaseRepositoryInterface
{
    /**
     * Get all models
     * 
     * @param array $columns
     * @param array $relations
     * @return Collection
     */
    public function all(array $columns = ['*'], array $relations = []): Collection;

    /**
     * Get all models paginated
     *
     * @param int $perPage
     * @param array $columns
     * @param array $relations
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15, array $columns = ['*'], array $relations = []): LengthAwarePaginator;

    /**
     * Find model by id
     *
     * @param int|string $modelId
     * @param array $columns
     * @param array $relations
     * @param array $appends
     * @return Model|null
     */
    public function findById(int|string $modelId, array $columns = ['*'], array $relations = [], array $appends = []): ?Model;

    /**
     * Find model by specific column
     *
     * @param string $column
     * @param mixed $value
     * @return Model|null
     */
    public function findByColumn(string $column, mixed $value): ?Model;

    /**
     * Create a model
     *
     * @param array $payload
     * @return Model
     */
    public function create(array $payload): Model;

    /**
     * Update existing model
     *
     * @param int|string $modelId
     * @param array $payload
     * @return bool
     */
    public function update(int|string $modelId, array $payload): bool;

    /**
     * Delete model by id
     *
     * @param int|string $modelId
     * @return bool
     */
    public function deleteById(int|string $modelId): bool;
}
