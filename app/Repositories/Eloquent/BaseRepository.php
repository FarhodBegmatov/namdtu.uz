<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\BaseRepositoryInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

abstract class BaseRepository implements BaseRepositoryInterface
{
    /**
     * @var Model
     */
    protected $model;

    /**
     * BaseRepository constructor.
     *
     * @param Model $model
     */
    public function __construct(Model $model)
    {
        $this->model = $model;
    }

    /**
     * @param array $columns
     * @param array $relations
     * @return Collection
     */
    public function all(array $columns = ['*'], array $relations = []): Collection
    {
        return $this->newQuery()->with($relations)->get($columns);
    }

    /**
     * @param int $perPage
     * @param array $columns
     * @param array $relations
     * @return LengthAwarePaginator
     */
    public function paginate(int $perPage = 15, array $columns = ['*'], array $relations = []): LengthAwarePaginator
    {
        return $this->newQuery()->with($relations)->paginate($perPage, $columns);
    }

    /**
     * @param int|string $modelId
     * @param array $columns
     * @param array $relations
     * @param array $appends
     * @return Model|null
     */
    public function findById(int|string $modelId, array $columns = ['*'], array $relations = [], array $appends = []): ?Model
    {
        return $this->newQuery()
            ->select($columns)
            ->with($relations)
            ->find($modelId)
                ?->append($appends);
    }

    /**
     * @param string $column
     * @param mixed $value
     * @return Model|null
     */
    public function findByColumn(string $column, mixed $value): ?Model
    {
        return $this->newQuery()->where($column, $value)->first();
    }

    /**
     * @param array $payload
     * @return Model
     */
    public function create(array $payload): Model
    {
        return $this->newQuery()->create($payload);
    }

    /**
     * @param int|string $modelId
     * @param array $payload
     * @return bool
     */
    public function update(int|string $modelId, array $payload): bool
    {
        $model = $this->findById($modelId);

        if (!$model) {
            return false;
        }

        return $model->update($payload);
    }

    /**
     * @param int|string $modelId
     * @return bool
     */
    public function deleteById(int|string $modelId): bool
    {
        $model = $this->findById($modelId);

        if (!$model) {
            return false;
        }

        return $model->delete();
    }

    /**
     * Get a new fresh query builder instance
     * 
     * @return Builder
     */
    protected function newQuery(): Builder
    {
        return $this->model->newQuery();
    }
}
