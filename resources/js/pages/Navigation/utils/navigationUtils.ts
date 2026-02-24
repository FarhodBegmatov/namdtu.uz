import type { NavigationNode, LocalizedText, FlatNavigationItem, FlatSelectItem } from '../types';
import { DEFAULT_MENU_NAME } from '../constants';

/**
 * Normalize navigation node from API response
 */
export const normalizeNavigationNode = (node: unknown): NavigationNode => {
    const n = node as Record<string, unknown>;
    return {
        id: Number(n.id),
        title: {
            uz: String((n.title as Record<string, unknown>)?.uz || ''),
            en: (n.title as Record<string, unknown>)?.en as string | undefined,
            ru: (n.title as Record<string, unknown>)?.ru as string | undefined,
        },
        children: Array.isArray(n.children) ? n.children.map(normalizeNavigationNode) : [],
        parent_id: n.parent_id !== null && n.parent_id !== undefined ? Number(n.parent_id) : null,
        order: Number(n.order || 0),
        url_uz: n.url_uz as string | undefined,
        url_en: n.url_en as string | undefined,
        url_ru: n.url_ru as string | undefined,
    };
};

/**
 * Parse menu name from different formats
 */
export const parseMenuName = (
    name: string | LocalizedText | null | undefined
): LocalizedText => {
    if (!name) {
        return { uz: DEFAULT_MENU_NAME };
    }

    if (typeof name === 'object') {
        return {
            uz: name.uz || DEFAULT_MENU_NAME,
            en: name.en,
            ru: name.ru,
        };
    }

    if (typeof name === 'string') {
        try {
            const parsed = JSON.parse(name);
            if (typeof parsed === 'object' && parsed !== null) {
                return {
                    uz: parsed.uz || DEFAULT_MENU_NAME,
                    en: parsed.en,
                    ru: parsed.ru,
                };
            }
            return { uz: name };
        } catch {
            return { uz: name };
        }
    }

    return { uz: DEFAULT_MENU_NAME };
};

/**
 * Flatten navigation tree to flat list with parent_id and order
 */
export const flattenTree = (
    nodes: NavigationNode[],
    parentId: number | null = null,
    result: FlatNavigationItem[] = []
): FlatNavigationItem[] => {
    nodes.forEach((node, index) => {
        result.push({
            id: node.id,
            parent_id: parentId,
            order: index,
        });

        if (node.children && node.children.length > 0) {
            flattenTree(node.children, node.id, result);
        }
    });
    return result;
};

/**
 * Flatten navigation for select dropdown (with levels)
 */
export const flattenNavigationForSelect = (
    items: NavigationNode[],
    level = 0
): FlatSelectItem[] => {
    const result: FlatSelectItem[] = [];
    items.forEach((item) => {
        result.push({ id: item.id, title: item.title.uz, level });
        if (item.children && item.children.length > 0) {
            result.push(...flattenNavigationForSelect(item.children, level + 1));
        }
    });
    return result;
};

/**
 * Find item by ID in navigation tree
 */
export const findItemById = (
    items: NavigationNode[],
    id: number
): NavigationNode | null => {
    for (const item of items) {
        if (item.id === id) return item;
        if (item.children) {
            const found = findItemById(item.children, id);
            if (found) return found;
        }
    }
    return null;
};

/**
 * Remove item by ID from navigation tree
 */
export const removeItemById = (
    items: NavigationNode[],
    id: number
): NavigationNode[] => {
    return items
        .filter((item) => item.id !== id)
        .map((item) => ({
            ...item,
            children: item.children ? removeItemById(item.children, id) : [],
        }));
};

/**
 * Check if child is descendant of parent
 */
export const isDescendant = (parent: NavigationNode, childId: number): boolean => {
    if (parent.id === childId) return true;
    if (!parent.children) return false;
    return parent.children.some((child: NavigationNode) => isDescendant(child, childId));
};

/**
 * Add item as child to parent
 */
export const addAsChild = (
    items: NavigationNode[],
    parentId: number,
    newChild: NavigationNode
): NavigationNode[] => {
    return items.map((item) => {
        if (item.id === parentId) {
            return {
                ...item,
                children: [...(item.children || []), { ...newChild, parent_id: parentId }],
            };
        }
        if (item.children) {
            return {
                ...item,
                children: addAsChild(item.children, parentId, newChild),
            };
        }
        return item;
    });
};

/**
 * Flatten tree for drag and drop (all nodes in flat list)
 */
export const flattenTreeForDnd = (nodes: NavigationNode[]): NavigationNode[] => {
    const result: NavigationNode[] = [];
    const traverse = (items: NavigationNode[]) => {
        items.forEach((item) => {
            result.push(item);
            if (item.children && item.children.length > 0) {
                traverse(item.children);
            }
        });
    };
    traverse(nodes);
    return result;
};

/**
 * Prepare navigation tree for saving by adding order and parent_id
 */
export const prepareForSave = (nodes: NavigationNode[], parentId: number | null = null): any[] => {
    return nodes.map((node, index) => ({
        id: node.id,
        title: node.title,
        url_uz: node.url_uz,
        url_en: node.url_en,
        url_ru: node.url_ru,
        parent_id: parentId,
        order: index,
        disabled: node.disabled || false,
        children: node.children && node.children.length > 0
            ? prepareForSave(node.children, node.id)
            : []
    }));
};

/**
 * Get all parent IDs of an item
 */
export const getParentIds = (
    items: NavigationNode[],
    itemId: number,
    parents: number[] = []
): number[] => {
    for (const item of items) {
        if (item.id === itemId) {
            return parents;
        }
        if (item.children) {
            const found = getParentIds(item.children, itemId, [...parents, item.id]);
            if (found.length > 0 || item.children.some((child: NavigationNode) => child.id === itemId)) {
                return found.length > 0 ? found : [...parents, item.id];
            }
        }
    }
    return [];
};

/**
 * Check if navigation trees are equal (for comparing changes)
 */
export const areNavigationTreesEqual = (
    tree1: NavigationNode[],
    tree2: NavigationNode[]
): boolean => {
    return JSON.stringify(tree1) === JSON.stringify(tree2);
};

/**
 * Get depth of navigation tree
 */
export const getTreeDepth = (nodes: NavigationNode[], currentDepth = 0): number => {
    if (!nodes || nodes.length === 0) return currentDepth;

    let maxDepth = currentDepth;
    nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
            const childDepth = getTreeDepth(node.children, currentDepth + 1);
            maxDepth = Math.max(maxDepth, childDepth);
        }
    });

    return maxDepth;
};

/**
 * Count total items in tree
 */
export const countTreeItems = (nodes: NavigationNode[]): number => {
    let count = nodes.length;
    nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
            count += countTreeItems(node.children);
        }
    });
    return count;
};

/**
 * Validate navigation tree structure
 */
export const validateNavigationTree = (nodes: NavigationNode[]): {
    isValid: boolean;
    errors: string[];
} => {
    const errors: string[] = [];
    const ids = new Set<number>();

    const validateNode = (node: NavigationNode, path: string) => {
        // Check for duplicate IDs
        if (ids.has(node.id)) {
            errors.push(`Duplicate ID found: ${node.id} at ${path}`);
        }
        ids.add(node.id);

        // Check required fields
        if (!node.title?.uz) {
            errors.push(`Missing Uzbek title at ${path}`);
        }

        // Validate children recursively
        if (node.children) {
            node.children.forEach((child, index) => {
                validateNode(child, `${path}/children[${index}]`);
            });
        }
    };

    nodes.forEach((node, index) => {
        validateNode(node, `root[${index}]`);
    });

    return {
        isValid: errors.length === 0,
        errors,
    };
};
