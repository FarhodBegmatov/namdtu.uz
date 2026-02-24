<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Menu;
use App\Models\Project;
use App\Services\Menu\MenuService;
use App\Services\Navigation\NavigationService;
use Inertia\Response as InertiaResponse;

/**
 * @method loadNavigationTree(mixed $id, $id1)
 */
class NavigationController extends Controller
{
    public function __construct(
        private readonly NavigationService $navigationService,
        private readonly MenuService $menuService
    ) {
    }

    /**
     * Display navigation page for a project
     */
    public function index(Project $project): InertiaResponse
    {
        $menu = Menu::where('project_id', $project->id)->first();

        if (!$menu) {
            // If no menu exists, show the page with empty state
            return Inertia::render('Navigation/Index', [
                'project' => $project,
                'initialNavigation' => [],
                'initialMenus' => [],
                'initialActiveMenu' => null
            ]);
        }

        return $this->renderNavigationPage($project, $menu->key);
    }

    /**
     * Display navigation page for a specific menu key
     */
    public function show(Project $project, string $menuKey): InertiaResponse
    {
        return $this->renderNavigationPage($project, $menuKey);
    }

    /**
     * Render the navigation page with the given project and menu key
     */
    private function renderNavigationPage(Project $project, string $menuKey): InertiaResponse
    {
        $menu = Menu::where('project_id', $project->id)
            ->where('key', $menuKey)
            ->firstOrFail();
        $navigationTree = $this->navigationService->getNavigationTree($project->id, $menu->id);
        return inertia('Navigation/Index', [
            'project' => $project,
            'menu' => $menu,
            'navigationTree' => $navigationTree,
            'availableMenus' => Menu::where('project_id', $project->id)->get()
        ]);
    }
}


