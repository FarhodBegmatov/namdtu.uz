import { Button } from '@/components/ui/button';
import { ChevronRight, Edit, Trash2, ExternalLink, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { INDENT_SIZE } from './constants';
import type { NavigationNode } from '@/pages/Navigation/types';

interface NavigationItemProps {
    item: NavigationNode;
    onEdit: (item: NavigationNode) => void;
    onDelete: (item: NavigationNode) => void;
    onView?: (item: NavigationNode) => void;
    level?: number;
    showActions?: boolean;
    showUrls?: boolean;
    variant?: 'default' | 'compact' | 'detailed';
}

/**
 * Static Navigation Item (without drag functionality)
 * Use this when drag-and-drop is not needed
 */
export default function NavigationItem({
                                           item,
                                           onEdit,
                                           onDelete,
                                           level = 0,
                                           showActions = true,
                                           showUrls = true,
                                           variant = 'default',
                                       }: NavigationItemProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = item.children && item.children.length > 0;

    if (variant === 'compact') {
        return (
            <CompactNavigationItem
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
                level={level}
                showActions={showActions}
            />
        );
    }

    if (variant === 'detailed') {
        return (
            <DetailedNavigationItem
                item={item}
                onEdit={onEdit}
                onDelete={onDelete}
                level={level}
                showActions={showActions}
            />
        );
    }

    return (
        <div className="space-y-1">
            <div
                className="group flex items-center gap-2 rounded-md border bg-white p-3 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                style={{ marginLeft: `${level * INDENT_SIZE}px` }}
            >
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
                        <div className="font-medium text-gray-900 dark:text-gray-100">
                            {item.title.uz}
                        </div>
                        {hasChildren && (
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                {item.children.length}
                            </span>
                        )}
                    </div>

                    {showUrls && (
                        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {item.url_uz && (
                                <span className="flex items-center gap-1">
                                    <ExternalLink className="h-3 w-3" />
                                    {item.url_uz}
                                </span>
                            )}
                            {item.title.en && <span className="ml-2">• {item.title.en}</span>}
                            {item.title.ru && <span className="ml-2">• {item.title.ru}</span>}
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                {showActions && (
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onEdit(item)}
                            type="button"
                        >
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onDelete(item)}
                            type="button"
                        >
                            <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                    </div>
                )}
            </div>

            {/* Children */}
            {hasChildren && isExpanded && (
                <div className="space-y-1">
                    {item.children.map((child) => (
                        <NavigationItem
                            key={child.id}
                            item={child}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            level={level + 1}
                            showActions={showActions}
                            showUrls={showUrls}
                            variant={variant}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Compact variant - minimal spacing and info
 */
function CompactNavigationItem({
                                   item,
                                   onEdit,
                                   onDelete,
                                   level = 0,
                                   showActions = true,
                               }: Omit<NavigationItemProps, 'variant' | 'showUrls'>) {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = item.children && item.children.length > 0;

    return (
        <div className="space-y-0.5">
            <div
                className="group flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                style={{ paddingLeft: `${level * 12 + 8}px` }}
            >
                {hasChildren ? (
                    <button onClick={() => setIsExpanded(!isExpanded)} type="button">
                        <ChevronRight
                            className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                    </button>
                ) : (
                    <div className="w-3" />
                )}

                <div className="flex-1 truncate">{item.title.uz}</div>

                {showActions && (
                    <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                            onClick={() => onEdit(item)}
                            className="rounded p-1 hover:bg-gray-200 dark:hover:bg-gray-700"
                            type="button"
                        >
                            <Edit className="h-3 w-3" />
                        </button>
                        <button
                            onClick={() => onDelete(item)}
                            className="rounded p-1 hover:bg-red-100 hover:text-red-600"
                            type="button"
                        >
                            <Trash2 className="h-3 w-3" />
                        </button>
                    </div>
                )}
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
                            showActions={showActions}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/**
 * Detailed variant - shows all information
 */
function DetailedNavigationItem({
                                    item,
                                    onEdit,
                                    onDelete,
                                    level = 0,
                                    showActions = true,
                                }: Omit<NavigationItemProps, 'variant' | 'showUrls'>) {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = item.children && item.children.length > 0;

    return (
        <div className="space-y-2">
            <div
                className="group rounded-lg border bg-white p-4 shadow-sm hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                style={{ marginLeft: `${level * INDENT_SIZE}px` }}
            >
                <div className="flex items-start gap-3">
                    {/* Expand Button */}
                    {hasChildren ? (
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="mt-1 rounded p-1 hover:bg-gray-100 dark:hover:bg-gray-700"
                            type="button"
                        >
                            <ChevronRight
                                className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                            />
                        </button>
                    ) : (
                        <div className="w-6" />
                    )}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="mb-2 flex items-center gap-2">
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                                {item.title.uz}
                            </h4>
                            {hasChildren && (
                                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                    {item.children.length} items
                                </span>
                            )}
                        </div>

                        {/* All Titles */}
                        <div className="space-y-1 text-sm">
                            {item.title.en && (
                                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                    <span className="font-medium">EN:</span>
                                    {item.title.en}
                                </div>
                            )}
                            {item.title.ru && (
                                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                    <span className="font-medium">RU:</span>
                                    {item.title.ru}
                                </div>
                            )}

                            {/* Descriptions */}
                            {(item.description?.uz || item.description?.en || item.description?.ru) && (
                                <div className="mt-2 text-xs text-gray-500 italic dark:text-gray-400">
                                    {item.description.uz && <div>UZ: {item.description.uz}</div>}
                                    {item.description.en && <div>EN: {item.description.en}</div>}
                                    {item.description.ru && <div>RU: {item.description.ru}</div>}
                                </div>
                            )}
                        </div>

                        {/* URLs */}
                        <div className="mt-2 space-y-1 text-xs text-gray-500 dark:text-gray-400">
                            {item.url_uz && (
                                <div className="flex items-center gap-2">
                                    <LinkIcon className="h-3 w-3" />
                                    <span>UZ: {item.url_uz}</span>
                                </div>
                            )}
                            {item.url_en && (
                                <div className="flex items-center gap-2">
                                    <LinkIcon className="h-3 w-3" />
                                    <span>EN: {item.url_en}</span>
                                </div>
                            )}
                            {item.url_ru && (
                                <div className="flex items-center gap-2">
                                    <LinkIcon className="h-3 w-3" />
                                    <span>RU: {item.url_ru}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    {showActions && (
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => onEdit(item)}
                                type="button"
                            >
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-red-50 hover:text-red-600"
                                onClick={() => onDelete(item)}
                                type="button"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Children */}
            {hasChildren && isExpanded && (
                <div className="space-y-2">
                    {item.children.map((child) => (
                        <DetailedNavigationItem
                            key={child.id}
                            item={child}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            level={level + 1}
                            showActions={showActions}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
