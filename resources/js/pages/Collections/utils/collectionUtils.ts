import { Collection } from "@/types";

export interface CollectionNode extends Collection {
    children?: CollectionNode[];
}

export const buildCollectionTree = (collections: Collection[]): CollectionNode[] => {
    const map = new Map<number, CollectionNode>();
    const roots: CollectionNode[] = [];

    collections.forEach(c => {
        map.set(c.id, { ...c, children: [] });
    });

    map.forEach(node => {
        if (node.parent_id) {
            const parent = map.get(node.parent_id);
            if (parent) {
                parent.children = parent.children || [];
                parent.children.push(node);
                // Sort by order
                parent.children.sort((a,b) => (a.order ?? 0) - (b.order ?? 0));
            } else {
                roots.push(node);
            }
        } else {
            roots.push(node);
        }
    });

    return roots.sort((a,b) => (a.order ?? 0) - (b.order ?? 0));
};

export const findCollectionById = (nodes: CollectionNode[], id: number): CollectionNode | null => {
    for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children) {
            const found = findCollectionById(node.children, id);
            if (found) return found;
        }
    }
    return null;
};

export const removeCollectionById = (nodes: CollectionNode[], id: number): CollectionNode[] => {
    return nodes
        .filter(n => n.id !== id)
        .map(n => ({
            ...n,
            children: n.children ? removeCollectionById(n.children, id) : []
        }));
};

export const isCollectionDescendant = (parent: CollectionNode, childId: number): boolean => {
    if (parent.id === childId) return true;
    if (!parent.children) return false;
    return parent.children.some(child => isCollectionDescendant(child, childId));
};

export const addCollectionAsChild = (
    nodes: CollectionNode[],
    parentId: number,
    child: CollectionNode
): CollectionNode[] => {
    return nodes.map(node => {
        if (node.id === parentId) {
            return {
                ...node,
                children: [...(node.children || []), { ...child, parent_id: parentId }]
            };
        }
        if (node.children) {
            return {
                ...node,
                children: addCollectionAsChild(node.children, parentId, child)
            };
        }
        return node;
    });
};

export const findCollectionIndexInTree = (nodes: CollectionNode[], id: number): number => {
    let globalIndex = 0;
    const find = (items: CollectionNode[]): boolean => {
        for (const item of items) {
            if (item.id === id) return true;
            globalIndex++;
            if (item.children && find(item.children)) return true;
        }
        return false;
    };
    find(nodes);
    return globalIndex;
};

export const insertCollectionAtSameLevel = (
    nodes: CollectionNode[],
    parentId: number | null,
    targetId: number,
    newNode: CollectionNode,
    position: 'before' | 'after' = 'before'
): CollectionNode[] => {
    // Deep clone to ensure immutability
    const newNodes: CollectionNode[] = JSON.parse(JSON.stringify(nodes));
    
    const findAndInsert = (items: CollectionNode[]): boolean => {
        if (parentId === null) {
            const idx = items.findIndex(s => s.id === targetId);
            if (idx !== -1) {
                const insertIdx = position === 'before' ? idx : idx + 1;
                items.splice(insertIdx, 0, { ...newNode, parent_id: null });
                return true;
            }
            // Even if parentId is null, the target might be nested, so we should keep searching?
            // Actually, in our logic, if parentId is known, we should use it.
        }

        for (const node of items) {
            if (node.id === parentId) {
                node.children = node.children || [];
                const idx = node.children.findIndex(s => s.id === targetId);
                if (idx !== -1) {
                    const insertIdx = position === 'before' ? idx : idx + 1;
                    node.children.splice(insertIdx, 0, { ...newNode, parent_id: parentId });
                    return true;
                }
            }
            if (node.children && findAndInsert(node.children)) return true;
        }
        return false;
    };

    // If parentId is null, and we didn't find the target in roots, 
    // it's possible the logic needs to search everywhere for targetId to find its actual parent.
    // Let's make it more robust.

    const success = findAndInsert(newNodes);
    
    if (!success && parentId === null) {
        // Target was not in roots, let's find its actual parent and try again
        const targetNode = findCollectionById(nodes, targetId);
        if (targetNode) {
            return insertCollectionAtSameLevel(nodes, targetNode.parent_id || null, targetId, newNode, position);
        }
    }

    return newNodes;
};

export const flattenCollectionTree = (nodes: CollectionNode[], result: CollectionNode[] = []): CollectionNode[] => {
    for (const node of nodes) {
        result.push(node);
        if (node.children?.length) {
            flattenCollectionTree(node.children, result);
        }
    }
    return result;
};

export const prepareCollectionsForSave = (nodes: CollectionNode[], parentId: number | null = null): any[] => {
    const list: any[] = [];
    nodes.forEach((node, index) => {
        list.push({
            id: Number(node.id),
            parent_id: parentId ? Number(parentId) : null,
            order: index
        });
        if (node.children && node.children.length > 0) {
            list.push(...prepareCollectionsForSave(node.children, node.id));
        }
    });
    return list;
};
