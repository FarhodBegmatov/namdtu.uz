import { Button } from '@/components/ui/button';
import { Save, RefreshCw, Undo } from 'lucide-react';
import CreateItemDialog from '@/pages/Navigation/CreateItemDialog';
import CreateMenuDialog from '@/pages/Navigation/CreateMenuDialog';
import type { NavigationNode, MenuFormData, NavigationItemFormData } from '@/pages/Navigation/types';

interface Collection {
    id: number;
    name: string;
}

interface PageHeaderProps {
    projectName: string;
    hasActiveMenu: boolean;
    hasUnsavedChanges: boolean;
    isSaving?: boolean;
    navigation: NavigationNode[];
    collections?: Collection[];
    onCreateMenu: (data: MenuFormData) => void;
    createItem: (data: NavigationItemFormData) => void;  // Changed from onCreateItem to createItem
    onSave: () => void;
    onRefresh?: () => void;
    onReset?: () => void;
}

export default function PageHeader({
                                       projectName,
                                       hasActiveMenu,
                                       hasUnsavedChanges,
                                       isSaving = false,
                                       navigation,
                                       collections = [],
                                       onCreateMenu,
                                       createItem,
                                       onSave,
                                       onRefresh,
                                       onReset,
                                   }: PageHeaderProps) {
    return (
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Title Section */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Navigation
                </h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {projectName}
                </p>
            </div>

            {/* Actions Section */}
            <div className="flex flex-wrap items-center gap-2">
                {/* Create Menu Button - Always visible */}
                <CreateMenuDialog onSubmit={onCreateMenu} />

                {/* Menu-specific Actions - Only when menu is active */}
                {hasActiveMenu && (
                    <>
                        <CreateItemDialog
                            navigation={navigation}
                            collections={collections}
                            onSubmit={createItem}
                        />

                        {/* Divider */}
                        <div className="h-6 w-px bg-gray-300 dark:bg-gray-600" />

                        {/* Reset Button - Only when has unsaved changes */}
                        {hasUnsavedChanges && onReset && (
                            <Button
                                onClick={onReset}
                                variant="ghost"
                                size="sm"
                                title="O'zgarishlarni bekor qilish"
                            >
                                <Undo className="mr-2 h-4 w-4" />
                                Bekor qilish
                            </Button>
                        )}

                        {/* Refresh Button - Optional */}
                        {onRefresh && (
                            <Button
                                onClick={onRefresh}
                                variant="ghost"
                                size="sm"
                                title="Sahifani yangilash"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        )}

                        {/* Save Button */}
                        <Button
                            onClick={onSave}
                            variant={hasUnsavedChanges ? 'default' : 'outline'}
                            size="sm"
                            disabled={!hasUnsavedChanges || isSaving}
                            className="min-w-[120px]"
                        >
                            <Save className="mr-2 h-4 w-4" />
                            {isSaving ? (
                                <span className="flex items-center gap-2">
                                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    Saqlanmoqda...
                                </span>
                            ) : hasUnsavedChanges ? (
                                'Saqlash *'
                            ) : (
                                'Saqlangan'
                            )}
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
