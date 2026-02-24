<?php

namespace App\Repositories\Eloquent;

use App\Repositories\Contracts\NavigationRepositoryInterface;
use App\Models\Menu;
use App\Models\Navigation;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

class EloquentNavigationRepository extends BaseRepository implements NavigationRepositoryInterface
{
    public function __construct(Navigation $model)
    {
        parent::__construct($model);
    }

    public function getTreeItems(Menu $menu): EloquentCollection
    {
        return $this->newQuery()
            ->where('menu_id', $menu->id)
            ->orderBy('order')
            ->get(); // Service will handle building tree structure usually, or repo returns flat list
    }

    public function findBySlug(Project $project, string $slug): ?Navigation
    {
        return $this->newQuery()
            ->whereHas('menu', fn($q) => $q->where('project_id', $project->id))
            ->where(function ($q) use ($slug) {
                // Check all slug/url fields
                $q->where('slug_uz', $slug)
                    ->orWhere('slug_ru', $slug)
                    ->orWhere('slug_en', $slug)
                    ->orWhere('url_uz', 'LIKE', "%/$slug")
                    ->orWhere('url_ru', 'LIKE', "%/$slug")
                    ->orWhere('url_en', 'LIKE', "%/$slug");
            })
            ->where('is_active', true)
            ->with(['parent', 'children'])
            ->first();
    }

    // Correction: I should trust the existing ApiController logic which uses `slug_uz`.
    // If that code was working, then `slug_*` columns exist.

    public function deleteByMenu(Menu $menu): void
    {
        $this->newQuery()->where('menu_id', $menu->id)->delete();
    }

    public function checkUrlExists(int $menuId, string $column, string $url, ?int $excludeId = null): bool
    {
        return $this->newQuery()
            ->where('menu_id', $menuId)
            ->where($column, $url)
            ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
            ->exists();
    }
}
