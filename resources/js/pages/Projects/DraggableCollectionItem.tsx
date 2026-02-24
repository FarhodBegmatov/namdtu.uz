import { Link } from '@inertiajs/react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronRight, GripVertical, Settings, MoreVertical } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CollectionNode, isCollectionDescendant } from '../Collections/utils/collectionUtils';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DraggableCollectionItemProps {
    item: CollectionNode;
    project: any;
    isCollectionActive: (id: number) => boolean;
    can: any;
    onEdit: (item: CollectionNode) => void;
    onDelete: (item: CollectionNode) => void;
    level?: number;
    isDraggable?: boolean;
    forceExpand?: boolean;
    activeCollectionId?: number;
}

export default function DraggableCollectionItem({
    item,
    project,
    isCollectionActive,
    can,
    onEdit,
    onDelete,
    level = 0,
    isDraggable = true,
    forceExpand = false,
    activeCollectionId,
}: DraggableCollectionItemProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    // Auto-expand when searching or when a child collection is active
    useEffect(() => {
        if (forceExpand) {
            setIsExpanded(true);
            return;
        }

        // Expand if any descendant is active
        if (activeCollectionId && hasChildren) {
            const isActiveDescendant = item.children.some(child => 
                child.id === activeCollectionId || isCollectionDescendant(child, activeCollectionId)
            );
            
            if (isActiveDescendant) {
                setIsExpanded(true);
            }
        }
    }, [forceExpand, activeCollectionId, hasChildren, item.children]);

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
        disabled: !isDraggable,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const INDENT_SIZE = 20;

    return (
        <div className="space-y-1">
            <div
                ref={setNodeRef}
                style={style}
                className={`
                    group flex items-center gap-1 rounded-md transition-colors
                    ${isCollectionActive(item.id) ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/50'}
                    ${isDragging ? 'ring-2 ring-primary shadow-lg z-50' : ''}
                `}
            >
                {/* Drag Handle */}
                {isDraggable && (
                    <div
                        {...attributes}
                        {...listeners}
                        className="p-2 text-muted-foreground hover:text-foreground cursor-grab touch-none active:cursor-grabbing"
                    >
                        <GripVertical className="h-4 w-4" />
                    </div>
                )}

                {/* Indentation & Expand/Collapse */}
                <div 
                    className="flex items-center" 
                    style={{ paddingLeft: `${level * INDENT_SIZE}px` }}
                >
                    {hasChildren ? (
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsExpanded(!isExpanded);
                            }}
                            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/5 transition-transform"
                            type="button"
                        >
                            <ChevronRight
                                className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                            />
                        </button>
                    ) : (
                        <div className="w-5" />
                    )}
                </div>

                {/* Link */}
                <Link
                    href={route('projects.collections.show', [project.id, item.id])}
                    className="flex-1 py-2 text-sm truncate"
                >
                    {item.name}
                </Link>

                {/* Actions */}
                <div className="flex items-center pr-1">
                    {can.access_collection_settings && (
                        <Link
                            href={route('projects.collections.edit', [project.id, item.id])}
                            className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md"
                        >
                            <Settings className="w-4 h-4" />
                        </Link>
                    )}

                    {(can.update_collection || can.delete_collection) && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md">
                                    <MoreVertical className="w-4 h-4" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {can.update_collection && (
                                    <DropdownMenuItem onClick={() => onEdit(item)}>
                                        Edit Collection
                                    </DropdownMenuItem>
                                )}
                                {can.delete_collection && (
                                    <DropdownMenuItem 
                                        className="text-destructive" 
                                        onClick={() => onDelete(item)}
                                    >
                                        Delete Collection
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>

            {/* Render children recursively */}
            {hasChildren && isExpanded && (
                <div className="space-y-1">
                    {item.children.map((child) => (
                        <DraggableCollectionItem
                            key={child.id}
                            item={child}
                            project={project}
                            isCollectionActive={isCollectionActive}
                            can={can}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            level={level + 1}
                            isDraggable={isDraggable}
                            forceExpand={forceExpand}
                            activeCollectionId={activeCollectionId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
