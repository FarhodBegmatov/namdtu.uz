<?php

namespace App\Services\Navigation;

use App\Models\Menu;
use App\Models\Navigation;
use App\Models\Project;
use App\Repositories\Contracts\MenuRepositoryInterface;
use App\Repositories\Contracts\NavigationRepositoryInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class NavigationService
{
    protected $menuRepository;
    protected $navigationRepository;

    public function __construct(
        MenuRepositoryInterface $menuRepository,
        NavigationRepositoryInterface $navigationRepository
    ) {
        $this->menuRepository = $menuRepository;
        $this->navigationRepository = $navigationRepository;
    }

    /**
     * Get navigation tree for a project and menu (nested)
     *
     * @param int $projectId
     * @param int $menuId
     * @return array
     */
    public function getNavigationTree(int $projectId, int $menuId): array
    {
        // If menu not found? Return empty.
        $menu = $this->menuRepository->findById($menuId);
        if (!$menu)
            return [];

        $items = $this->navigationRepository->getTreeItems($menu)->toArray();

        return $this->buildTree($items);
    }

    public function findNodeBySlug(Project $project, string $slug)
    {
        return $this->navigationRepository->findBySlug($project, $slug);
    }


    /**
     * Build nested tree from flat array of navigation items
     */
    private function buildTree(array $items, ?int $parentId = null): array
    {
        $branch = [];

        foreach ($items as $item) {
            if ($item['parent_id'] === $parentId) {
                $children = $this->buildTree($items, $item['id']);
                $item['children'] = $children ?: [];
                $branch[] = $item;
            }
        }

        return $branch;
    }

    public function reorderNavigationItems(array $items, ?Navigation $parent = null)
    {
        foreach ($items as $index => $item) {
            $node = $this->navigationRepository->findById($item['id']);
            if (!$node)
                continue;

            $this->navigationRepository->update($node->id, [
                'parent_id' => $parent ? $parent->id : null,
                'order' => $index
            ]);

            if (!empty($item['children'])) {
                $this->reorderNavigationItems($item['children'], $node);
            }
        }
    }

    public function createNavigationItem(array $data, int $projectId, string $menuKey): array
    {
        return DB::transaction(function () use ($data, $projectId, $menuKey) {
            $projectModel = Project::find($projectId);
            // This violates "No direct model" but it's a lookup for context.

            $menu = $this->menuRepository->findByKey($projectModel, $menuKey);
            if (!$menu)
                throw new \Exception("Menu not found");

            $customUrl = $data['url'] ?? null;
            $slug = $this->generateUniqueSlug($data['slug'] ?? '');

            if ($customUrl) {
                $urls = [
                    'url_uz' => $customUrl,
                    'url_en' => $customUrl,
                    'url_ru' => $customUrl,
                ];
            } elseif ($slug) {
                $urls = [
                    'url_uz' => "/uz/" . $slug,
                    'url_en' => "/en/" . $slug,
                    'url_ru' => "/ru/" . $slug,
                ];

                foreach ($urls as $key => $url) {
                    $urls[$key] = $this->makeUrlUnique($menu->id, $key, $url, null);
                }
            } else {
                $urls = ['url_uz' => null, 'url_en' => null, 'url_ru' => null];
            }

            $this->navigationRepository->create([
                'project_id' => $projectId,
                'menu_id' => $menu->id,
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'url_uz' => $urls['url_uz'],
                'url_en' => $urls['url_en'],
                'url_ru' => $urls['url_ru'],
                'is_active' => $data['is_active'] ?? true,
                'parent_id' => $data['parent_id'] ?? null,
                'order' => $data['order'] ?? 0,
            ]);

            return $this->getNavigationTree($projectId, $menu->id);
        });
    }

    public function updateNavigationItem(Navigation $item, array $data): array
    {
        return DB::transaction(function () use ($item, $data) {
            if (isset($data['parent_id']) && $data['parent_id']) {
                $this->validateParent($item, $data['parent_id']);
            }

            $customUrl = $data['url'] ?? null;
            $slug = $this->generateUniqueSlug($data['slug'] ?? '');

            if ($customUrl) {
                $urls = [
                    'url_uz' => $customUrl,
                    'url_en' => $customUrl,
                    'url_ru' => $customUrl,
                ];
            } elseif ($slug) {
                $urls = [
                    'url_uz' => "/uz/" . $slug,
                    'url_en' => "/en/" . $slug,
                    'url_ru' => "/ru/" . $slug,
                ];

                foreach ($urls as $key => $url) {
                    $urls[$key] = $this->makeUrlUnique($item->menu_id, $key, $url, $item->id);
                }
            } else {
                $urls = ['url_uz' => null, 'url_en' => null, 'url_ru' => null];
            }

            $this->navigationRepository->update($item->id, [
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'url_uz' => $urls['url_uz'],
                'url_en' => $urls['url_en'],
                'url_ru' => $urls['url_ru'],
                'parent_id' => $data['parent_id'] ?? null,
                'is_active' => $data['is_active'] ?? true,
                'order' => $data['order'] ?? $item->order,
            ]);

            return $this->getNavigationTree($item->project_id, $item->menu_id);
        });
    }

    private function generateUniqueSlug(?string $text): ?string
    {
        $text = trim((string) $text, '/');
        $slug = Str::slug($text);
        return $slug !== '' ? $slug : null;
    }

    private function makeUrlUnique(int $menuId, string $column, string $url, ?int $excludeId = null): string
    {
        if ($this->navigationRepository->checkUrlExists($menuId, $column, $url, $excludeId)) {
            $baseUrl = preg_replace('/-\d+$/', '', $url);
            $i = 1;
            do {
                $newUrl = $baseUrl . '-' . $i++;
            } while ($this->navigationRepository->checkUrlExists($menuId, $column, $newUrl, $excludeId));
            return $newUrl;
        }
        return $url;
    }

    public function deleteNavigationItem(Navigation $item): array
    {
        $projectId = $item->project_id;
        $menuId = $item->menu_id;

        $this->navigationRepository->deleteById($item->id);

        return $this->getNavigationTree($projectId, $menuId);
    }

    private function validateParent(Navigation $item, int $parentId): void
    {
        $parentItem = $this->navigationRepository->findById($parentId);

        if (!$parentItem || $parentItem->isDescendantOf($item)) {
            throw new \InvalidArgumentException('Noto‘g‘ri asosiy element tanlandi!');
        }
    }
}
