import { Link, usePage, router } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

import { Project, SharedData, Collection, UserCan } from '@/types';

import { Button } from '@/components/ui/button';
import { Plus, Settings, GripVertical, MoreVertical } from 'lucide-react';
import { SearchBar } from '@/components/ui/search-bar';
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import CreateCollectionModal from '@/pages/Collections/CreateCollectionModal';
import DeleteCollectionModal from '@/pages/Collections/DeleteCollectionModal';
import { 
    buildCollectionTree, 
    CollectionNode, 
    flattenCollectionTree, 
    findCollectionById,
    removeCollectionById,
    isCollectionDescendant,
    addCollectionAsChild,
    prepareCollectionsForSave,
    insertCollectionAtSameLevel,
    findCollectionIndexInTree
} from '../Collections/utils/collectionUtils';
import DraggableCollectionItem from './DraggableCollectionItem';

interface Props {
    project: Project;
}

export default function ProjectSidebar({ project }: Props) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCollection, setSelectedCollection] = useState<Collection | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState('');
    const [collections, setCollections] = useState(project.collections ?? []);
    const page = usePage<SharedData>();
    const can = (page.props.userCan as UserCan) || {};
    const { collection } = (page.props as any) || {};

    const [activeId, setActiveId] = useState<number | null>(null);

    // Update collections when project data changes
    useEffect(() => {
        setCollections(project.collections ?? []);
    }, [project.collections]);

    const isCollectionActive = (collectionId: number) => {
        if (page.component === 'Collections/Show' || page.component === 'Collections/Edit') {
            return collection?.id === collectionId;
        }

        return false;
    };

    const collectionTree = useMemo(() => buildCollectionTree(collections), [collections]);

    const filterTree = (nodes: CollectionNode[], query: string, forceInclude = false): CollectionNode[] => {
        return nodes.reduce((acc: CollectionNode[], node) => {
            const selfMatches = node.name.toLowerCase().includes(query.toLowerCase()) || 
                               node.slug.toLowerCase().includes(query.toLowerCase());
            
            const keepAllChildren = forceInclude || selfMatches;
            const filteredChildren = node.children ? filterTree(node.children, query, keepAllChildren) : [];
            
            if (selfMatches || forceInclude || filteredChildren.length > 0) {
                acc.push({
                    ...node,
                    children: filteredChildren
                });
            }
            return acc;
        }, []);
    };

    const displayTree = searchQuery ? filterTree(collectionTree, searchQuery) : collectionTree;
    const flatItemsForSortable = flattenCollectionTree(displayTree);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as number);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over, delta } = event;
        setActiveId(null);

        if (!over || active.id === over.id) return;

        const draggedId = active.id as number;
        const overId = over.id as number;

        const draggedItem = findCollectionById(collectionTree, draggedId);
        const overItem = findCollectionById(collectionTree, overId);

        if (!draggedItem || !overItem) return;

        // Prevent cycle
        if (isCollectionDescendant(draggedItem, overId)) {
            return;
        }

        const draggedIndex = findCollectionIndexInTree(collectionTree, draggedId);
        const overIndex = findCollectionIndexInTree(collectionTree, overId);

        let newTree = removeCollectionById(collectionTree, draggedId);

        // Nesting threshold (dragging to the right)
        const NESTING_THRESHOLD = 25;
        const isMovingRight = delta.x > NESTING_THRESHOLD;

        if (draggedIndex > overIndex) {
            // Dragged up → insert as sibling of overItem (same level as overItem)
            newTree = insertCollectionAtSameLevel(newTree, overItem.parent_id, overId, draggedItem, 'before');
        } else {
            // Dragged down
            if (isMovingRight) {
                // Moving right AND down → nest into overItem
                newTree = addCollectionAsChild(newTree, overId, draggedItem);
            } else {
                // Moving down vertically → insert as sibling after overItem
                newTree = insertCollectionAtSameLevel(newTree, overItem.parent_id, overId, draggedItem, 'after');
            }
        }

        const newCollectionsForSave = prepareCollectionsForSave(newTree);
        
        // Update local state by rebuilding flat list from tree
        const newFlatList = JSON.parse(JSON.stringify(flattenCollectionTree(newTree)));
        setCollections(newFlatList);

        // Update the order in the backend via Inertia router
        router.post(route('projects.collections.reorder', project.id), {
            collections: newCollectionsForSave
        }, {
            preserveState: true,
            preserveScroll: true,
            onError: (errors) => {
                console.error('Failed to update collection order:', errors);
                setCollections(project.collections ?? []);
            }
        });
    };

    return (
        <div>
            <aside className="w-full lg:w-64 space-y-4 sticky top-4">
                <div className="flex items-center justify-between">
                    <h3 className="font-medium">Collections</h3>
                    {can.create_collection && (
                        <Button
                            variant="default"
                            size="sm"
                            className="h-6 px-1 text-xs"
                            onClick={() => setIsCreateModalOpen(true)}
                        >
                            <Plus className="mr-1" />
                            Add New
                        </Button>
                    )}
                </div>

                <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search collections..."
                    className="px-1"
                />

                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCorners}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext
                        items={flatItemsForSortable.map(item => item.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <div className="space-y-1">
                            {displayTree.map((item) => (
                                <DraggableCollectionItem
                                    key={item.id}
                                    item={item}
                                    project={project}
                                    isCollectionActive={isCollectionActive}
                                    can={can}
                                    onEdit={(item) => {
                                        setSelectedCollection(item);
                                        setIsEditModalOpen(true);
                                    }}
                                    onDelete={(item) => {
                                        setSelectedCollection(item);
                                        setIsDeleteModalOpen(true);
                                    }}
                                    isDraggable={!!can.update_collection && !searchQuery}
                                    forceExpand={!!searchQuery}
                                    activeCollectionId={collection?.id}
                                />
                            ))}
                            {displayTree.length === 0 && (
                                <p className="text-sm text-muted-foreground px-2">
                                    {searchQuery ? 'No collections found' : 'No collections yet'}
                                </p>
                            )}
                        </div>
                    </SortableContext>

                    <DragOverlay>
                        {activeId ? (
                            <div className="bg-accent text-accent-foreground p-3 rounded-md shadow-2xl border flex items-center gap-2">
                                <GripVertical className="h-4 w-4" />
                                <span className="text-sm font-medium">
                                    {collections.find(c => c.id === activeId)?.name}
                                </span>
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>
            </aside>

            <CreateCollectionModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                project={project}
                collections={collections}
            />

            <CreateCollectionModal
                open={isEditModalOpen}
                onOpenChange={setIsEditModalOpen}
                project={project}
                collection={selectedCollection}
                collections={collections}
            />

            {selectedCollection && (
                <DeleteCollectionModal
                    open={isDeleteModalOpen}
                    onOpenChange={setIsDeleteModalOpen}
                    projectId={project.id}
                    collection={selectedCollection}
                />
            )}
        </div>
    );
}
