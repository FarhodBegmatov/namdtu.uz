import { Button } from '@/components/ui/button';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronRight, Edit, GripVertical, Trash2, ExternalLink} from 'lucide-react';
import { useState } from 'react';
import { INDENT_SIZE } from './constants';
import type { NavigationNode } from '@/pages/Navigation/types';

interface DraggableNavigationItemProps {
    item: NavigationNode;
    onEdit: (item: NavigationNode) => void;
    onDelete: (item: NavigationNode) => void;
    onView?: (item: NavigationNode) => void;
    level?: number;
    isDraggable?: boolean;
}

export default function DraggableNavigationItem({
                                                    item,
                                                    onEdit,
                                                    onDelete,
                                                    level = 0,
                                                    isDraggable = true,
                                                }: DraggableNavigationItemProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
        disabled: !isDraggable,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        marginLeft: `${level * INDENT_SIZE}px`,
    };

    return (
        <div className="space-y-1">
            <div
                ref={setNodeRef}
                style={style}
                className={`
                    group flex items-center gap-2 rounded-md border bg-white p-3
                    hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700
                    ${isDragging ? 'ring-2 ring-blue-500 shadow-lg' : ''}
                `}
            >
                {/* Drag Handle */}
                {isDraggable && (
                    <button
                        {...attributes}
                        {...listeners}
                        className="cursor-grab touch-none active:cursor-grabbing"
                        type="button"
                        aria-label="Drag to reorder"
                    >
                        <GripVertical className="h-4 w-4 text-gray-400 transition-colors hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300" />
                    </button>
                )}

                {/* Expand/Collapse Button */}
                {hasChildren ? (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex items-center rounded p-1 hover:bg-gray-100 dark:hover:bg-gray-600"
                        type="button"
                        aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                        <ChevronRight
                            className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                    </button>
                ) : (
                    <div className="w-6" />
                )}

                {/* Item Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                            {item.title.uz}
                        </div>
                        {hasChildren && (
                            <span className="flex-shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                {item.children.length}
                            </span>
                        )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {item.url_uz && (
                            <span className="flex items-center gap-1 truncate">
                                <ExternalLink className="h-3 w-3 flex-shrink-0" />
                                {item.url_uz}
                            </span>
                        )}
                        {item.title.ru && (
                            <span className="hidden md:inline">• {item.title.ru}</span>
                        )}
                    </div>
                    {/* Descriptions */}
                    {!item.parent_id && (item.description?.uz || item.description?.en || item.description?.ru) && (
                        <div className="mt-2 text-xs text-gray-400 italic dark:text-gray-500">
                            {item.description.uz && <div className="truncate">UZ: {item.description.uz}</div>}
                            {item.description.en && <div className="truncate">EN: {item.description.en}</div>}
                            {item.description.ru && <div className="truncate">RU: {item.description.ru}</div>}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => onEdit(item)}
                        type="button"
                        aria-label="Edit item"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                        onClick={() => onDelete(item)}
                        type="button"
                        aria-label="Delete item"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Children */}
            {hasChildren && isExpanded && (
                <div className="space-y-1">
                    {item.children.map((child) => (
                        <DraggableNavigationItem
                            key={child.id}
                            item={child}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            level={level + 1}
                            isDraggable={isDraggable}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Compact variant without drag handle
 */
export function CompactNavigationItem({
                                          item,
                                          onEdit,
                                          onDelete,
                                          level = 0,
                                      }: Omit<DraggableNavigationItemProps, 'isDraggable'>) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    return (
        <div className="space-y-1">
            <div
                className="group flex items-center gap-2 rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
                style={{ paddingLeft: `${level * INDENT_SIZE + 8}px` }}
            >
                {hasChildren ? (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="flex items-center"
                        type="button"
                    >
                        <ChevronRight
                            className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                    </button>
                ) : (
                    <div className="w-3" />
                )}

                <div className="flex-1 truncate text-sm">
                    {item.title.uz}
                </div>

                <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                    <button
                        onClick={() => onEdit(item)}
                        className="rounded p-1 hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                        <Edit className="h-3 w-3" />
                    </button>
                    <button
                        onClick={() => onDelete(item)}
                        className="rounded p-1 hover:bg-red-100 hover:text-red-600"
                    >
                        <Trash2 className="h-3 w-3" />
                    </button>
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div>
                    {item.children.map((child) => (
                        <CompactNavigationItem
                            key={child.id}
                            item={child}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            level={level + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Read-only variant (no actions)
 */
export function ReadOnlyNavigationItem({
                                           item,
                                           level = 0,
                                           onClick,
                                       }: {
    item: NavigationNode;
    level?: number;
    onClick?: (item: NavigationNode) => void;
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    return (
        <div className="space-y-1">
            <div
                className={`
                    flex items-center gap-2 rounded-md p-2
                    ${onClick ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800' : ''}
                `}
                style={{ paddingLeft: `${level * INDENT_SIZE + 8}px` }}
                onClick={() => onClick?.(item)}
            >
                {hasChildren ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                        type="button"
                    >
                        <ChevronRight
                            className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                    </button>
                ) : (
                    <div className="w-4" />
                )}

                <div className="flex-1">
                    <div className="font-medium">{item.title.uz}</div>
                    {item.url_uz && (
                        <div className="text-xs text-gray-500">{item.url_uz}</div>
                    )}
                </div>

                {hasChildren && (
                    <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs dark:bg-gray-700">
                        {item.children.length}
                    </span>
                )}
            </div>

            {hasChildren && isExpanded && (
                <div>
                    {item.children.map((child) => (
                        <ReadOnlyNavigationItem
                            key={child.id}
                            item={child}
                            level={level + 1}
                            onClick={onClick}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
