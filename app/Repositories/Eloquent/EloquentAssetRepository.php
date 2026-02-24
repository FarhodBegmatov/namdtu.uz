<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\AssetRepositoryInterface;
use App\Models\Asset;
use App\Models\Project;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Database\Eloquent\Builder;
use Carbon\Carbon;

class EloquentAssetRepository extends BaseRepository implements AssetRepositoryInterface
{
    public function __construct(Asset $model)
    {
        parent::__construct($model);
    }

    public function getAssets(Project $project, array $filters = [], array $pagination = [], array $sorting = []): LengthAwarePaginator|EloquentCollection
    {
        $query = Asset::query()->where('project_id', $project->id)->with('metadata');

        // Search
        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('filename', 'LIKE', "%{$search}%")
                    ->orWhere('original_filename', 'LIKE', "%{$search}%")
                    ->orWhere('mime_type', 'LIKE', "%{$search}%");
            });
        }

        // Type
        if (!empty($filters['type'])) {
            $this->applyTypeFilter($query, $filters['type']);
        }

        // Date Filter
        if (!empty($filters['date_filter'])) {
            $this->applyDateFilter($query, $filters['date_filter']);
        }

        // Folder Filter
        if (array_key_exists('folder_id', $filters)) {
            $folderId = $filters['folder_id'];
            if ($folderId === 'root' || $folderId === null || $folderId === 'null') {
                $query->whereNull('folder_id');
            } else {
                $query->where('folder_id', $folderId);
            }
        }

        // Sorting
        $this->applySorting($query, $sorting['sort'] ?? null);

        // Pagination
        $perPage = $pagination['per_page'] ?? 10;
        return $query->paginate($perPage);
    }

    public function findByIdentifier(Project $project, string|int $identifier): ?Asset
    {
        return Asset::query()
            ->where('project_id', $project->id)
            ->where(function ($q) use ($identifier) {
                if (is_numeric($identifier)) {
                    $q->where('id', $identifier);
                } else {
                    $q->where('uuid', $identifier);
                }
            })
            ->with('metadata')
            ->first();
    }

    public function findByFilename(Project $project, string $filename): ?Asset
    {
        return Asset::query()
            ->where('project_id', $project->id)
            ->where('original_filename', $filename)
            ->with('metadata')
            ->first();
    }

    private function applyTypeFilter(Builder $query, string $type)
    {
        switch ($type) {
            case 'image':
                $query->whereIn('extension', ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp']);
                break;
            case 'video':
                $query->whereIn('extension', ['mp4', 'webm', 'ogg', 'mov', 'avi', 'wmv', 'flv']);
                break;
            case 'audio':
                $query->whereIn('extension', ['mp3', 'wav', 'ogg', 'aac', 'flac']);
                break;
            case 'document':
                $query->whereIn('extension', ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt']);
                break;
        }
    }

    private function applyDateFilter(Builder $query, string $dateFilter)
    {
        switch ($dateFilter) {
            case 'today':
                $query->whereDate('created_at', Carbon::today());
                break;
            case 'week':
                $query->where('created_at', '>=', Carbon::now()->subDays(7));
                break;
            case 'month':
                $query->where('created_at', '>=', Carbon::now()->subDays(30));
                break;
            case 'quarter':
                $query->where('created_at', '>=', Carbon::now()->subDays(90));
                break;
        }
    }

    private function applySorting(Builder $query, ?string $sort)
    {
        switch ($sort) {
            case 'newest':
                $query->orderBy('created_at', 'desc');
                break;
            case 'oldest':
                $query->orderBy('created_at', 'asc');
                break;
            case 'name_asc': // Support both conventions if needed
            case 'name':
                $query->orderBy('original_filename', 'asc');
                break;
            case 'name_desc':
                $query->orderBy('original_filename', 'desc');
                break;
            case 'size_asc':
                $query->orderBy('size', 'asc');
                break;
            case 'size_desc':
            case 'size':
                $query->orderBy('size', 'desc');
                break;
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }
    }
}
