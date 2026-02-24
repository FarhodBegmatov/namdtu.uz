import { Button } from '@/components/ui/button';
import { Trash2, Settings, Eye, EyeOff } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MENU_COLORS } from '@/pages/Navigation/constants';
import type { Menu } from '@/pages/Navigation/types';

interface MenuTabsProps {
    menus: Menu[];
    activeMenu: string | null;
    onMenuChange: (menuKey: string) => void;
    onMenuDelete: (menuKey: string) => void;
    onMenuEdit?: (menu: Menu) => void;
    onMenuToggle?: (menu: Menu) => void;
    canDelete: boolean;
}

export default function MenuTabs({
                                     menus,
                                     activeMenu,
                                     onMenuChange,
                                     onMenuDelete,
                                     onMenuEdit,
                                     onMenuToggle,
                                     canDelete,
                                 }: MenuTabsProps) {
    if (menus.length === 0) return null;

    return (
        <div className="mb-6">
            <div className="flex flex-wrap items-center gap-3">
                {menus.map((menu) => {
                    const isActive = activeMenu === menu.key;
                    const menuName = menu.parsedName?.uz || 'Unnamed Menu';

                    return (
                        <div
                            key={menu.key}
                            className="group relative flex items-center gap-1 rounded-lg transition-all"
                        >
                            {/* Menu Tab Button */}
                            <button
                                className={`
                                    rounded-lg px-4 py-2 text-sm font-medium transition-all
                                    ${isActive ? MENU_COLORS.ACTIVE : MENU_COLORS.INACTIVE}
                                    hover:shadow-md focus:outline-none focus:ring-2
                                    focus:ring-blue-500 focus:ring-offset-2
                                `}
                                onClick={() => onMenuChange(menu.key)}
                                aria-label={`Select ${menuName} menu`}
                                aria-pressed={isActive}
                            >
                                <span className="flex items-center gap-2">
                                    {menuName}
                                    {!menu.is_active && (
                                        <EyeOff className="h-3 w-3 opacity-60" aria-label="Inactive" />
                                    )}
                                </span>
                            </button>

                            {/* Menu Actions Dropdown */}
                            {(canDelete || onMenuEdit || onMenuToggle) && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                                            aria-label="Menu actions"
                                        >
                                            <Settings className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48">
                                        {/* Edit Menu */}
                                        {onMenuEdit && (
                                            <DropdownMenuItem
                                                onClick={() => onMenuEdit(menu)}
                                                className="cursor-pointer"
                                            >
                                                <Settings className="mr-2 h-4 w-4" />
                                                Tahrirlash
                                            </DropdownMenuItem>
                                        )}

                                        {/* Toggle Active Status */}
                                        {onMenuToggle && (
                                            <DropdownMenuItem
                                                onClick={() => onMenuToggle(menu)}
                                                className="cursor-pointer"
                                            >
                                                {menu.is_active ? (
                                                    <>
                                                        <EyeOff className="mr-2 h-4 w-4" />
                                                        Yashirish
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="mr-2 h-4 w-4" />
                                                        Ko'rsatish
                                                    </>
                                                )}
                                            </DropdownMenuItem>
                                        )}

                                        {/* Delete Menu */}
                                        {canDelete && (
                                            <>
                                                {(onMenuEdit || onMenuToggle) && <DropdownMenuSeparator />}
                                                <DropdownMenuItem
                                                    onClick={() => onMenuDelete(menu.key)}
                                                    className="cursor-pointer text-red-600 focus:text-red-600 dark:text-red-400"
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    O'chirish
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {/* Simple Delete Button (Fallback if no dropdown) */}
                            {canDelete && !onMenuEdit && !onMenuToggle && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                                    onClick={() => onMenuDelete(menu.key)}
                                    aria-label={`Delete ${menuName} menu`}
                                >
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Info Text */}
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                {menus.length} ta menyu • Aktiv: {activeMenu ? menus.find((m) => m.key === activeMenu)?.parsedName?.uz : 'Tanlanmagan'}
            </p>
        </div>
    );
}
