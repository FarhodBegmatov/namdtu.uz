import { FileQuestion, FolderOpen, Inbox, Menu, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NAVIGATION_MESSAGES } from '@/pages/Navigation/constants';
import React from 'react';
import type { MenuFormData } from '@/pages/Navigation/types';

interface EmptyStateProps {
    message?: string;
    description?: string;
    icon?: 'default' | 'menu' | 'folder' | 'inbox';
    action?: {
        label: string;
        onClick: () => void;
        icon?: React.ReactNode;
    };
    className?: string;
}

export default function EmptyState({
                                       message,
                                       description,
                                       icon = 'default',
                                       action,
                                       className = '',
                                   }: EmptyStateProps) {
    const icons = {
        default: FileQuestion,
        menu: Menu,
        folder: FolderOpen,
        inbox: Inbox,
    };

    const IconComponent = icons[icon];

    return (
        <div
            className={`
                flex min-h-[400px] flex-col items-center justify-center
                rounded-lg border-2 border-dashed border-gray-300
                bg-gray-50 p-12 text-center
                dark:border-gray-700 dark:bg-gray-800/50
                ${className}
            `}
        >
            {/* Icon */}
            <div className="mb-4 rounded-full bg-gray-200 p-4 dark:bg-gray-700">
                <IconComponent className="h-12 w-12 text-gray-400 dark:text-gray-500" />
            </div>

            {/* Message */}
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
                {message || NAVIGATION_MESSAGES.INFO.NO_MENUS}
            </h3>

            {/* Description */}
            {description && (
                <p className="mb-6 max-w-md text-sm text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}

            {/* Action Button */}
            {action && (
                <Button onClick={action.onClick} size="lg">
                    {action.icon || <Plus className="mr-2 h-5 w-5" />}
                    {action.label}
                </Button>
            )}
        </div>
    );
}

/**
 * Specialized empty state for no menus
 */
export function NoMenusEmptyState({
    onCreateMenu
}: {
    onCreateMenu: (data: MenuFormData) => void
}) {
    return (
        <EmptyState
            icon="menu"
            message="Hozircha menyu yo'q"
            description="Navigatsiya menyularini yaratish uchun quyidagi tugmani bosing. Menyu yaratganingizdan so'ng, unga elementlar qo'sha olasiz."
            action={{
                label: 'Birinchi menyuni yaratish',
                onClick: () => onCreateMenu({
                    name: {
                        uz: 'Yangi menyu',
                        en: 'New menu',
                        ru: 'Новое меню'
                    }
                }),
            }}
        />
    );
}

/**
 * Specialized empty state for no items in menu
 */
export function NoItemsEmptyState({ onCreateItem }: { onCreateItem: () => void }) {
    return (
        <EmptyState
            icon="inbox"
            message={NAVIGATION_MESSAGES.INFO.NO_ITEMS}
            description="Bu menyuda hali birorta element yo'q. Birinchi navigatsiya elementini yaratish uchun quyidagi tugmani bosing."
            action={{
                label: 'Element qo\'shish',
                onClick: onCreateItem,
            }}
        />
    );
}

/**
 * Specialized empty state for search results
 */
export function NoSearchResultsEmptyState({
                                              searchQuery,
                                              onClearSearch,
                                          }: {
    searchQuery: string;
    onClearSearch: () => void;
}) {
    return (
        <EmptyState
            icon="folder"
            message="Hech narsa topilmadi"
            description={`"${searchQuery}" so'rovi bo'yicha hech qanday natija topilmadi. Boshqa kalit so'zni sinab ko'ring.`}
            action={{
                label: 'Qidiruvni tozalash',
                onClick: onClearSearch,
            }}
        />
    );
}

/**
 * Compact empty state variant
 */
export function CompactEmptyState({
                                      message,
                                      action,
                                  }: {
    message?: string;
    action?: { label: string; onClick: () => void };
}) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 py-12 text-center dark:border-gray-700 dark:bg-gray-800/50">
            <Inbox className="mb-3 h-10 w-10 text-gray-400 dark:text-gray-500" />
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                {message || 'Bo\'sh'}
            </p>
            {action && (
                <Button onClick={action.onClick} size="sm" variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    {action.label}
                </Button>
            )}
        </div>
    );
}

/**
 * Empty state with illustration
 */
export function IllustratedEmptyState({
                                          title,
                                          description,
                                          action,
                                      }: {
    title: string;
    description: string;
    action?: { label: string; onClick: () => void };
}) {
    return (
        <div className="flex min-h-[500px] flex-col items-center justify-center rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 p-12 text-center dark:from-gray-800 dark:to-gray-900">
            {/* Illustration Placeholder */}
            <div className="mb-6">
                <svg
                    className="h-48 w-48 text-gray-300 dark:text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={0.5}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                </svg>
            </div>

            {/* Content */}
            <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
                {title}
            </h2>
            <p className="mb-8 max-w-lg text-gray-600 dark:text-gray-400">
                {description}
            </p>

            {/* Action */}
            {action && (
                <Button onClick={action.onClick} size="lg" className="shadow-lg">
                    <Plus className="mr-2 h-5 w-5" />
                    {action.label}
                </Button>
            )}
        </div>
    );
}

/**
 * Loading empty state
 */
export function LoadingEmptyState({ message = 'Yuklanmoqda...' }: { message?: string }) {
    return (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-12 dark:border-gray-700 dark:bg-gray-800/50">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600 dark:border-gray-700 dark:border-t-blue-400" />
            <p className="text-sm text-gray-500 dark:text-gray-400">{message}</p>
        </div>
    );
}

/**
 * Error empty state
 */
export function ErrorEmptyState({
                                    message = 'Xatolik yuz berdi',
                                    onRetry,
                                }: {
    message?: string;
    onRetry?: () => void;
}) {
    return (
        <EmptyState
            icon="default"
            message={message}
            description="Ma'lumotlarni yuklashda xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring."
            action={
                onRetry
                    ? {
                        label: 'Qayta urinish',
                        onClick: onRetry,
                    }
                    : undefined
            }
        />
    );
}
