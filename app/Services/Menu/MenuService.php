<?php

namespace App\Services\Menu;

use App\Models\Menu;
use App\Models\Project;
use App\Repositories\Contracts\MenuRepositoryInterface;
use App\Repositories\Contracts\NavigationRepositoryInterface; // To delete items
use Illuminate\Support\Facades\DB;

class MenuService
{
    protected $menuRepository;
    protected $navigationRepository;

    public function __construct(
        MenuRepositoryInterface $menuRepository,
        NavigationRepositoryInterface $navigationRepository
    ) {
        $this->menuRepository = $menuRepository;
        $this->navigationRepository = $navigationRepository; // Circular dependency if NavService uses MenuService? No, Services should be independent or layered.
        // MenuService uses NavRepo to delete items. That's fine.
    }

    public function createMenu(Project $project, array $data): Menu
    {
        return DB::transaction(function () use ($project, $data) {
            // Repositories usually don't have 'create' with custom key logic unless we pass it.
            // Or we just use BaseRepo::create.
            // The original logic had: 'key' => 'menu_' . now()->timestamp

            return $this->menuRepository->create([
                'project_id' => $project->id,
                'name' => $data['name'],
                'key' => 'menu_' . now()->timestamp,
                'is_active' => true,
            ]);
        });
    }

    public function updateMenu(Menu $menu, array $data): Menu
    {
        return DB::transaction(function () use ($menu, $data) {
            $this->menuRepository->update($menu->id, [
                'name' => $data['name'],
                'is_active' => $data['is_active'] ?? true,
            ]);

            return $menu->fresh();
        });
    }

    public function deleteMenu(Menu $menu): void
    {
        DB::transaction(function () use ($menu) {
            // Delete navigation items first
            $this->navigationRepository->deleteByMenu($menu);

            $this->menuRepository->deleteById($menu->id);
        });
    }
}
