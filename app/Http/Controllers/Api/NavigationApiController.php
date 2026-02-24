<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Project;
use App\Services\Menu\MenuService;

use App\Services\Navigation\NavigationService;
use Exception;
use Illuminate\Http\JsonResponse;

class NavigationApiController extends Controller
{
    // Need to inject MenuService for menu retrieval?
    // And NavigationService for items.

    protected $navigationService;
    protected $menuService; // Needed?

    public function __construct(NavigationService $navigationService)
    {
        $this->navigationService = $navigationService;
    }


    public function getMenus(Project $project, \App\Repositories\Contracts\MenuRepositoryInterface $menuRepo): JsonResponse
    {
        try {
            // Using Repo directly for read.
            $menus = $menuRepo->getByProject($project);
            return response()->json($menus);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch menus',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function getNavigationsByMenu(Project $project, string $menuKey, \App\Repositories\Contracts\MenuRepositoryInterface $menuRepo): JsonResponse
    {
        // Find menu
        $menu = $menuRepo->findByKey($project, $menuKey);

        if (!$menu || !$menu->is_active) {
            return response()->json(['message' => 'Menu not found or inactive'], 404);
        }

        // Get Tree
        // Service expects projectId, menuId.
        $items = $this->navigationService->getNavigationTree($project->id, $menu->id);

        return response()->json([
            'success' => true,
            'data' => [
                'menu' => $menu->only(['id', 'name', 'key']),
                'items' => $items
            ]
        ]);
    }

    public function getNavigationBySlug(Project $project, string $slug): JsonResponse
    {
        $item = $this->navigationService->findNodeBySlug($project, $slug);

        if (!$item) {
            return response()->json(['message' => 'Not found'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $item
        ]);
    }
    // Navigation Item Mutations
    public function storeItem(Project $project, \App\Http\Requests\Navigation\StoreNavigationItemRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            $tree = $this->navigationService->createNavigationItem($data, $project->id, $data['menu']);
            return response()->json(['success' => true, 'data' => $tree]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error creating item'], 500);
        }
    }

    public function updateItem(Project $project, \App\Models\Navigation $item, \App\Http\Requests\Navigation\UpdateNavigationItemRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            $tree = $this->navigationService->updateNavigationItem($item, $data);
            return response()->json(['success' => true, 'data' => $tree]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error updating item'], 500);
        }
    }

    public function destroy(Project $project, \App\Models\Navigation $item): JsonResponse
    {
        try {
            $tree = $this->navigationService->deleteNavigationItem($item);
            return response()->json(['success' => true, 'data' => $tree]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error deleting item'], 500);
        }
    }

    public function reorder(Project $project, string $menuKey, \Illuminate\Http\Request $request, \App\Repositories\Contracts\MenuRepositoryInterface $menuRepo): JsonResponse
    {
        $menu = $menuRepo->findByKey($project, $menuKey);
        if (!$menu)
            return response()->json(['message' => 'Menu not found'], 404);

        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|integer', // exists check can be added
            'items.*.children' => 'array',
        ]);

        try {
            $this->navigationService->reorderNavigationItems($validated['items']);
            $tree = $this->navigationService->getNavigationTree($project->id, $menu->id);
            return response()->json(['success' => true, 'data' => $tree]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error reordering'], 500);
        }
    }

    // Menu Mutations
    // Need MenuService
    public function createMenu(Project $project, \App\Http\Requests\Menu\StoreMenuRequest $request, MenuService $menuService): JsonResponse
    {
        try {
            $menu = $menuService->createMenu($project, $request->validated());
            return response()->json(['success' => true, 'menu' => $menu]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error creating menu'], 500);
        }
    }

    public function updateMenu(Project $project, Menu $menu, \App\Http\Requests\Menu\UpdateMenuRequest $request, MenuService $menuService): JsonResponse
    {
        try {
            $menu = $menuService->updateMenu($menu, $request->validated());
            return response()->json(['success' => true, 'menu' => $menu]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error updating menu'], 500);
        }
    }

    public function destroyMenu(Project $project, Menu $menu, MenuService $menuService): JsonResponse
    {
        try {
            $menuService->deleteMenu($menu);
            return response()->json(['success' => true]);
        } catch (Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error deleting menu'], 500);
        }
    }
}
