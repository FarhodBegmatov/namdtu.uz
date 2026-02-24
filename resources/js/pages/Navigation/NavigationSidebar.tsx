import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    closestCorners,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import DraggableNavigationItem from './DraggableNavigationItem';
import { NoItemsEmptyState } from '@/components/navigation/EmptyState';
import {
    findItemById,
    removeItemById,
    isDescendant,
    addAsChild,
} from './utils/navigationUtils'; // mavjud funksiyalar
import { DRAG_ACTIVATION_DISTANCE } from './constants';
import type { NavigationNode } from '@/pages/Navigation/types';

interface NavigationSidebarProps {
    navigation: NavigationNode[];
    onReorder: (newNodes: NavigationNode[]) => void;
    onEdit: (item: NavigationNode) => void;
    onDelete: (item: NavigationNode) => void;
    onView?: (item: NavigationNode) => void;
    onCreateItem?: () => void;
    isLoading?: boolean;
    isDraggable?: boolean;
}

/**
 * Daraxtni tekis ro'yxatga aylantirish
 */
function flattenTree(nodes: NavigationNode[], result: NavigationNode[] = []): NavigationNode[] {
    for (const node of nodes) {
        result.push(node);
        if (node.children?.length) {
            flattenTree(node.children, result);
        }
    }
    return result;
}

/**
 * Daraxt bo'yicha element indeksini topish
 */
function findIndexInTree(tree: NavigationNode[], id: number): number {
    const flat = flattenTree(tree);
    return flat.findIndex(item => item.id === id);
}

/**
 * parentId bilan bir xil darajada, overId oldiga item qo'shish
 */
function insertAtSameLevel(
    tree: NavigationNode[],
    parentId: number | null,
    overId: number,
    item: NavigationNode
): NavigationNode[] {
    const newTree = [...tree];

    // parentId darajasidagi arrayni topamiz
    const findParentArray = (nodes: NavigationNode[], pid: number | null): NavigationNode[] | null => {
        if (pid === null) return nodes;
        for (const node of nodes) {
            if (node.id === pid) {
                if (!node.children) node.children = [];
                return node.children;
            }
            if (node.children) {
                const found = findParentArray(node.children, pid);
                if (found) return found;
            }
        }
        return null;
    };

    const siblings = findParentArray(newTree, parentId);

    if (!siblings) return newTree;

    // Elementni avvalgi joyidan olib tashlaymiz
    const filteredSiblings = siblings.filter(s => s.id !== item.id);

    // overId ning indexini topamiz
    const index = filteredSiblings.findIndex(s => s.id === overId);

    // o'sha indexga item ni joylashtiramiz
    filteredSiblings.splice(index, 0, item);

    // parentId bo'yicha qayta joylashtiramiz
    if (parentId === null) {
        newTree.splice(0, newTree.length, ...filteredSiblings);
    } else {
        const parentNode = findItemById(newTree, parentId);
        if (parentNode) {
            parentNode.children = filteredSiblings;
        }
    }

    return newTree;
}

export default function NavigationSidebar({
                                              navigation,
                                              onReorder,
                                              onEdit,
                                              onDelete,
                                              onView,
                                              onCreateItem,
                                              isLoading = false,
                                              isDraggable = true,
                                          }: NavigationSidebarProps) {
    const [activeId, setActiveId] = useState<number | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: DRAG_ACTIVATION_DISTANCE,
            },
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as number);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over || active.id === over.id) return;

        const draggedId = active.id as number;
        const overId = over.id as number;

        const draggedItem = findItemById(navigation, draggedId);
        const overItem = findItemById(navigation, overId);

        if (!draggedItem || !overItem) return;

        // Farzandlik siklini oldini olish
        if (isDescendant(draggedItem, overId)) {
            return;
        }

        const draggedIndex = findIndexInTree(navigation, draggedId);
        const overIndex = findIndexInTree(navigation, overId);

        let newTree = removeItemById(navigation, draggedId);

        if (draggedIndex > overIndex) {
            // Chapga siljitish → overItem bilan bir xil darajaga qo'shamiz
            newTree = insertAtSameLevel(newTree, overItem.parent_id, overId, draggedItem);
        } else {
            // O'ngga siljitish → overItem ning farzandi sifatida qo'shamiz
            newTree = addAsChild(newTree, overId, draggedItem);
        }

        onReorder(newTree);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 dark:border-gray-700 dark:border-t-blue-400" />
                    <p className="text-sm text-gray-500 dark:text-gray-400">Yuklanmoqda...</p>
                </div>
            </div>
        );
    }

    if (!navigation || navigation.length === 0) {
        return onCreateItem ? (
            <NoItemsEmptyState onCreateItem={onCreateItem} />
        ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-800/50">
                <p className="text-gray-500 dark:text-gray-400">Bu menyuda hech qanday element yo'q</p>
            </div>
        );
    }

    const flatItems = flattenTree(navigation);
    const activeItem = activeId ? findItemById(navigation, activeId) : null;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <SortableContext
                items={flatItems.map((item) => item.id)}
                strategy={verticalListSortingStrategy}
                disabled={!isDraggable}
            >
                <div className="space-y-2">
                    {navigation
                        .filter(item => !item.disabled)
                        .map((item) => (
                            <DraggableNavigationItem
                                key={item.id}
                                item={item}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onView={onView}
                                level={0}
                                isDraggable={isDraggable}
                            />
                        ))}
                </div>
            </SortableContext>

            <DragOverlay>
                {activeItem ? (
                    <div className="rounded-md border-2 border-blue-500 bg-white p-3 shadow-2xl dark:bg-gray-800">
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                            {activeItem.title.uz}
                        </div>
                        {activeItem.url_uz && (
                            <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {activeItem.url_uz}
                            </div>
                        )}
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
