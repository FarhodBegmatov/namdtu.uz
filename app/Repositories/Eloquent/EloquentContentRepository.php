<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\ContentRepositoryInterface;
use App\Models\ContentEntry;
use App\Models\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Builder;

class EloquentContentRepository extends BaseRepository implements ContentRepositoryInterface
{
    public function __construct(ContentEntry $model)
    {
        parent::__construct($model);
    }

    /**
     * Get content entries based on complex filters
     */
    public function getEntries(Collection $collectionModel, array $filters = [], array $pagination = [], array $sorting = []): LengthAwarePaginator|EloquentCollection|ContentEntry
    {
        // Initialize standard Builder instead of Relation to fix type hinting issues
        $query = ContentEntry::query()->where('collection_id', $collectionModel->id);

        // 1. Apply State Filter
        $this->applyStateFilter($query, $filters['state'] ?? 'published');

        // 2. Apply Locale Filter
        if (!empty($filters['locale'])) {
            $query->where('locale', $filters['locale']);
        }

        // 2.1 Apply Global Search (Flexible Title/Name Focus)
        if (!empty($filters['search'])) {
            $searchTerm = $filters['search'];
            $query->whereHas('fieldValues', function ($fvq) use ($searchTerm) {
                // Focus search on fields that typically represent the content title/name
                $fvq->whereHas('field', function ($fq) {
                    $fq->whereIn('name', ['title', 'name', 'label', 'subject', 'headline']);
                })->where(function ($vq) use ($searchTerm) {
                    $vq->where('text_value', 'like', "%{$searchTerm}%")
                        ->orWhere('json_value', 'like', "%{$searchTerm}%"); // For translatable fields
                });
            });
        }

        // 3. Apply Advanced 'Where' Filters
        if (!empty($filters['where']) && is_array($filters['where'])) {
            $this->applyAdvancedConditions($query, $filters['where']);
        }

        // 4. Handle Singleton
        if ($collectionModel->is_singleton) {
            return $this->loadRelations($query, $filters['exclude'] ?? [])->first() ?? new ContentEntry();
        }

        // 5. Apply Sorting & Pagination
        $sortParam = $sorting['sort'] ?? null;
        $isCoreSort = true;

        if ($sortParam) {
            $firstPart = explode(',', $sortParam)[0];
            [$col] = array_pad(explode(':', $firstPart), 1, '');
            if (!in_array($col, ['id', 'uuid', 'locale', 'status', 'created_at', 'updated_at', 'published_at'])) {
                $isCoreSort = false;
            }
        }

        if ($isCoreSort) {
            $this->applySorting($query, $sortParam);
        }

        $query = $this->loadRelations($query, $filters['exclude'] ?? []);
        $paginate = isset($pagination['paginate']) ? (int) $pagination['paginate'] : (isset($pagination['per_page']) ? (int) $pagination['per_page'] : 0);

        if ($isCoreSort) {
            if ($paginate > 0) {
                return $query->paginate($paginate);
            }
            return $query->get();
        }

        // Field-based memory sort (Fetch all then paginating manually)
        $entries = $query->get();
        $entries = $this->applyMemorySort($entries, $sortParam);

        if ($paginate > 0) {
            $currentPage = \Illuminate\Pagination\Paginator::resolveCurrentPage() ?: 1;
            return new LengthAwarePaginator(
                $entries->forPage($currentPage, $paginate)->values(),
                $entries->count(),
                $paginate,
                $currentPage,
                ['path' => \Illuminate\Pagination\Paginator::resolveCurrentPath()]
            );
        }

        return $entries;
    }

    /**
     * Find a single entry by UUID within a collection
     */
    public function findByUuid(Collection $collectionModel, string $uuid, array $filters = []): ?ContentEntry
    {
        $query = ContentEntry::query()
            ->where('collection_id', $collectionModel->id)
            ->where('uuid', $uuid);

        if (isset($filters['state'])) {
            $this->applyStateFilter($query, $filters['state']);
        }

        if (!empty($filters['locale'])) {
            $query->where('locale', $filters['locale']);
        }

        return $this->loadRelations($query, $filters['exclude'] ?? [])->first();
    }

    // ------------------------------------------------------------------------
    // Helper Methods
    // ------------------------------------------------------------------------

    private function applyStateFilter(Builder $query, ?string $state): void
    {
        switch ($state) {
            case 'only_draft':
                $query->where('status', 'draft');
                break;
            case 'all':
                $query->withTrashed();
                break;
            case 'trashed':
                $query->onlyTrashed();
                break;
            case 'published':
            default:
                $query->where('status', 'published');
                break;
        }
    }

    private function loadRelations(Builder $query, mixed $excludeFields): Builder
    {
        $excludeArray = [];
        if ($excludeFields) {
            $excludeArray = is_array($excludeFields) ? $excludeFields : array_map('trim', explode(',', $excludeFields));
        }

        $with = [
            'fieldValues.field',
            'fieldValues.mediaRelations.asset.metadata',
            'fieldValues.valueRelations.related',
        ];

        if (!empty($excludeArray)) {
            $with['fieldValues'] = function ($q) use ($excludeArray) {
                $q->whereHas('field', function ($fq) use ($excludeArray) {
                    $fq->whereNotIn('name', $excludeArray);
                });
            };
        }

        return $query->with($with);
    }

    private function applySorting(Builder $query, ?string $sortParam): void
    {
        if (!$sortParam) {
            $query->orderBy('created_at', 'desc');
            $query->orderBy('id', 'desc');
            return;
        }

        $parts = explode(',', $sortParam);
        foreach ($parts as $part) {
            [$col, $dir] = array_pad(explode(':', $part), 2, 'ASC');
            $dir = strtoupper($dir) === 'DESC' ? 'DESC' : 'ASC';
            if (in_array($col, ['id', 'uuid', 'locale', 'status', 'created_at', 'updated_at', 'published_at'])) {
                $query->orderBy($col, $dir);
            }
        }
    }

    private function applyMemorySort(EloquentCollection $entries, string $sortParam): EloquentCollection
    {
        $firstPart = explode(',', $sortParam)[0];
        [$col, $dir] = array_pad(explode(':', $firstPart), 2, 'ASC');
        $dir = strtoupper($dir) === 'DESC' ? 'DESC' : 'ASC';

        if (!in_array($col, ['id', 'created_at', 'updated_at', 'published_at'])) {
            return $entries->sortBy(function ($entry) use ($col) {
                $val = $entry->fieldValues->firstWhere(fn($fv) => $fv->field && $fv->field->name === $col);
                if (!$val)
                    return null;

                // If JSON value (often translatable), try to get value for current entry locale
                if ($val->json_value && is_array($val->json_value)) {
                    return $val->json_value[$entry->locale] ?? (array_values($val->json_value)[0] ?? null);
                }

                return $val->text_value ?? $val->number_value ?? $val->boolean_value ?? $val->date_value ?? $val->datetime_value ?? null;
            }, SORT_REGULAR, $dir === 'DESC');
        }

        return $entries;
    }

    private function applyAdvancedConditions(Builder $query, array $whereParams): void
    {
        $coreColumns = ['id', 'uuid', 'locale', 'status', 'created_at', 'updated_at', 'published_at'];

        // Logic copied and adapted from ContentController

        $applyCondition = function ($boolean, $col, $operator, $val, $builder = null) use (&$query, $coreColumns) {
            $builder = $builder ?? $query;
            $opMap = [
                'eq' => '=',
                'lt' => '<',
                'lte' => '<=',
                'gt' => '>',
                'gte' => '>=',
                'not' => '!=',
            ];
            $operator = strtolower($operator);

            if (in_array($col, $coreColumns)) {
                // Core column logic
                if (in_array($operator, ['in', 'not_in'])) {
                    $method = $operator === 'in' ? ($boolean === 'or' ? 'orWhereIn' : 'whereIn') : ($boolean === 'or' ? 'orWhereNotIn' : 'whereNotIn');
                    $builder->{$method}($col, is_array($val) ? $val : explode(',', $val));
                } elseif (in_array($operator, ['null', 'not_null'])) {
                    $method = $operator === 'null' ? ($boolean === 'or' ? 'orWhereNull' : 'whereNull') : ($boolean === 'or' ? 'orWhereNotNull' : 'whereNotNull');
                    $builder->{$method}($col);
                } elseif (in_array($operator, ['between', 'not_between'])) {
                    $vals = is_array($val) ? $val : explode(',', $val);
                    $method = $operator === 'between' ? ($boolean === 'or' ? 'orWhereBetween' : 'whereBetween') : ($boolean === 'or' ? 'orWhereNotBetween' : 'whereNotBetween');
                    $builder->{$method}($col, $vals);
                } elseif ($operator === 'like') {
                    $builder->{$boolean === 'or' ? 'orWhere' : 'where'}($col, 'like', "%$val%");
                } else {
                    $symbol = $opMap[$operator] ?? '=';
                    $builder->{$boolean === 'or' ? 'orWhere' : 'where'}($col, $symbol, $val);
                }
            } else {
                // Field value logic
                $this->applyFieldValueCondition($builder, $boolean, $col, $operator, $val, $opMap);
            }
        };

        // Standard Recursive Parsing
        $orGroup = $whereParams['or'] ?? [];
        unset($whereParams['or']);

        foreach ($whereParams as $field => $cond) {
            $this->parseConditionItem('and', $field, $cond, $applyCondition, $query, $coreColumns);
        }

        foreach ($orGroup as $field => $cond) {
            $this->parseConditionItem('or', $field, $cond, $applyCondition, $query, $coreColumns);
        }
    }

    private function parseConditionItem($boolean, $field, $cond, $applyCondition, $query, $coreColumns)
    {
        if (is_numeric($field)) {
            // Nested Group
            foreach ($cond as $nestedField => $nestedCond) {
                if (is_array($nestedCond)) {
                    $operatorKeys = ['eq', 'lt', 'lte', 'gt', 'gte', 'not', 'like', 'in', 'not_in', 'null', 'not_null', 'between', 'not_between'];
                    $firstKey = array_key_first($nestedCond);
                    if (in_array(strtolower($firstKey), $operatorKeys)) {
                        foreach ($nestedCond as $op => $value) {
                            $applyCondition($boolean, $nestedField, $op, $value);
                        }
                    } else {
                        // Relation
                        foreach ($nestedCond as $subField => $subVal) {
                            $this->applyRelationCondition($query, $boolean, $nestedField, $subField, $subVal, $applyCondition, $coreColumns);
                        }
                    }
                } else {
                    $applyCondition($boolean, $nestedField, 'eq', $nestedCond);
                }
            }
        } else {
            if (is_array($cond)) {
                $operatorKeys = ['eq', 'lt', 'lte', 'gt', 'gte', 'not', 'like', 'in', 'not_in', 'null', 'not_null', 'between', 'not_between'];
                $firstKey = array_key_first($cond);
                if (in_array(strtolower($firstKey), $operatorKeys)) {
                    foreach ($cond as $op => $value) {
                        $applyCondition($boolean, $field, $op, $value);
                    }
                } else {
                    foreach ($cond as $subField => $subVal) {
                        $this->applyRelationCondition($query, $boolean, $field, $subField, $subVal, $applyCondition, $coreColumns);
                    }
                }
            } else {
                $applyCondition($boolean, $field, 'eq', $cond);
            }
        }
    }

    private function applyFieldValueCondition($builder, $boolean, $col, $operator, $val, $opMap)
    {
        if ($operator === 'not') {
            $doesntHave = function ($q) use ($col, $val) {
                $q->whereHas('field', fn($f) => $f->where('name', $col))
                    ->where(function ($inner) use ($val) {
                        $inner->where('text_value', $val)
                            ->orWhereJsonContains('json_value', $val);
                    });
            };

            if ($boolean === 'or') {
                $builder->orWhere(function ($sub) use ($doesntHave) {
                    $sub->whereDoesntHave('fieldValues', $doesntHave);
                });
            } else {
                $builder->whereDoesntHave('fieldValues', $doesntHave);
            }
            return;
        }

        $builder->{$boolean === 'or' ? 'orWhereHas' : 'whereHas'}('fieldValues', function ($q) use ($col, $operator, $val, $opMap) {
            $q->whereHas('field', fn($f) => $f->where('name', $col));

            $applyBasic = function ($q3, $comp, $v) {
                $q3->where(function ($inner) use ($comp, $v) {
                    $inner->where('text_value', $comp, $comp === 'like' ? "%$v%" : $v)
                        ->orWhereJsonContains('json_value', $v);

                    if (is_numeric($v)) {
                        $inner->orWhere('number_value', $comp, $v);
                    }
                    $booleanMap = ['true' => true, 'false' => false, '1' => true, '0' => false];
                    if (is_string($v) && isset($booleanMap[strtolower($v)])) {
                        $inner->orWhere('boolean_value', $comp, $booleanMap[strtolower($v)]);
                    }
                });
            };

            switch ($operator) {
                case 'like':
                    $applyBasic($q, 'like', $val);
                    break;
                case 'lt':
                case 'lte':
                case 'gt':
                case 'gte':
                    $symbol = $opMap[$operator];
                    $applyBasic($q, $symbol, $val);
                    break;
                case 'in':
                case 'not_in':
                    $vals = is_array($val) ? $val : explode(',', $val);
                    $q->where(function ($inner) use ($vals, $operator) {
                        foreach ($vals as $v) {
                            $inner->{$operator === 'in' ? 'orWhere' : 'where'}('text_value', $operator === 'in' ? '=' : '!=', $v)
                                ->orWhereJsonContains('json_value', $v);
                        }
                    });
                    break;
                case 'between':
                case 'not_between':
                    $vals = is_array($val) ? $val : explode(',', $val);
                    if (count($vals) >= 2) {
                        [$min, $max] = $vals;
                        $method = $operator === 'between' ? 'whereBetween' : 'whereNotBetween';
                        $q->where(function ($inner) use ($min, $max, $method) {
                            if (is_numeric($min) && is_numeric($max))
                                $inner->{$method}('number_value', [$min, $max]);
                            $inner->orWhere(function ($txt) use ($min, $max, $method) {
                                $txt->{$method}('text_value', [$min, $max]);
                            });
                        });
                    }
                    break;
                default:
                    $applyBasic($q, '=', $val);
            }
        });
    }

    private function applyRelationCondition($query, $boolean, $field, $subField, $subVal, $applyCondition, $coreColumns)
    {
        if (is_array($subVal)) {
            foreach ($subVal as $op => $val) {
                $query->{$boolean === 'or' ? 'orWhereHas' : 'whereHas'}('fieldValues', function ($q) use ($field, $subField, $op, $val, $applyCondition, $coreColumns) {
                    $q->whereHas('field', fn($f) => $f->where('name', $field))
                        ->whereHas('valueRelations.related', function ($relQ) use ($subField, $op, $val, $applyCondition, $coreColumns) {
                            $applyCondition('and', $subField, $op, $val, $relQ);
                        });
                });
            }
        } else {
            $query->{$boolean === 'or' ? 'orWhereHas' : 'whereHas'}('fieldValues', function ($q) use ($field, $subField, $subVal, $applyCondition, $coreColumns) {
                $q->whereHas('field', fn($f) => $f->where('name', $field))
                    ->whereHas('valueRelations.related', function ($relQ) use ($subField, $subVal, $applyCondition, $coreColumns) {
                        $applyCondition('and', $subField, 'eq', $subVal, $relQ);
                    });
            });
        }
    }
}
