<?php

namespace App\Repositories\Contracts;

use App\Models\Menu;
use App\Models\Navigation;
use App\Models\Project;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;

interface NavigationRepositoryInterface extends BaseRepositoryInterface
{
    /**
     * Get active navigation items for a menu
     *
     * @param Menu $menu
     * @return EloquentCollection
     */
    public function getTreeItems(Menu $menu): EloquentCollection;

    /**
     * Find navigation item by slug in any language
     *
     * @param Project $project
     * @param string $slug
     * @return Navigation|null
     */
    public function findBySlug(Project $project, string $slug): ?Navigation;

    /**
     * Delete items by menu
     */
    public function deleteByMenu(Menu $menu): void;

    /**
     * Check for uniqueness of URL
     */
    public function checkUrlExists(int $menuId, string $column, string $url, ?int $excludeId = null): bool;
}
