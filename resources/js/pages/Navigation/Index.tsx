import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import api from '@/services/api';

import PageHeader from '@/components/navigation/PageHeader';
import MenuTabs from '@/components/navigation/MenuTabs';
import UnsavedChangesAlert from '@/components/navigation/UnsavedChangesAlert';
import EmptyState, { NoMenusEmptyState } from '@/components/navigation/EmptyState';
import EditItemDialog from './EditItemDialog';
import NavigationSidebar from './NavigationSidebar';

import { useNavigation } from '@/hooks/navigation/useNavigation';
import { navigationApi } from '@/pages/Navigation/services/navigationApi';
import { parseMenuName } from './utils/navigationUtils';
import { NAVIGATION_MESSAGES } from './constants';
import type { NavigationNode, Menu, Project, MenuFormData } from '@/pages/Navigation/types';

interface Props {
    project: Project;
    initialNavigation: NavigationNode[];
    initialMenus: Menu[];
    initialActiveMenu: string | null;
}

interface CollectionItem {
    id: number;
    name: string;
    title?: string;
    slug?: string;
    key?: string;
}

export default function NavigationIndex({
    project,
    initialNavigation = [],
    initialMenus = [],
    initialActiveMenu = null,
}: Props) {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeMenu, setActiveMenu] = useState<string | null>(initialActiveMenu);
    const [menus, setMenus] = useState<Menu[]>(initialMenus);
    const [collections, setCollections] = useState<CollectionItem[]>([]);

    // Fetch menus from API
    const fetchMenus = useCallback(async () => {
        try {
            setIsLoading(true);
            const response = await navigationApi.getMenus(project.id) as any;
            console.log('Fetched menus:', response);
            // Check if response is an array or has a data property that's an array
            const menuData = Array.isArray(response) ? response :
                (Array.isArray(response?.data) ? response.data : []);

            console.log('Processed menus:', menuData);
            setMenus(menuData);

            setActiveMenu(prevActiveMenu => {
                if (menuData.length > 0 && !prevActiveMenu) {
                    return menuData[0].key || menuData[0].id?.toString();
                }
                return prevActiveMenu;
            });
        } catch (err) {
            console.error('Error fetching menus:', err);
            setError('Failed to load navigation menus');
            toast.error(NAVIGATION_MESSAGES.ERROR.LOAD_FAILED);
        } finally {
            setIsLoading(false);
        }
    }, [project.id]);



    // Set API Project ID on mount
    useEffect(() => {
        if (project?.uuid) {
            api.setProjectId(project.uuid);
        }
    }, [project.uuid]);

    // Fetch collections from API
    const fetchCollections = useCallback(async () => {
        try {
            const response = await api.get<any>(`/collections`); // Api service adds baseURL /api

            const collectionsData = Array.isArray(response)
                ? response
                : (response?.data || []);

            const formattedCollections = collectionsData.map((item: CollectionItem) => ({
                id: item.id,
                name: item.name || item.title || `Collection ${item.id}`,
                slug: item.slug || item.key || `collection-${item.id}`
            }));

            setCollections(formattedCollections);
            return formattedCollections;
        } catch (error) {
            console.error('Collections fetch error:', error);
            toast.error(NAVIGATION_MESSAGES.ERROR.LOAD_FAILED);
            return [];
        }
    }, [project.id]);

    // useNavigation hook for navigation management
    const {
        navigation,
        hasUnsavedChanges,
        editingItem,
        editDialogOpen,
        setEditDialogOpen,
        isSaving,
        saveOrder,
        createItem,
        updateItem,
        deleteItem,
        handleReorder,
        handleEditItem,
        resetChanges,
        loadNavigation,
    } = useNavigation({
        projectId: project.id,
        initialNavigation,
        activeMenu,
    });

    // Load data on component mount and when dependencies change
    useEffect(() => {
        console.log('Component mounted, loading data...');
        const loadData = async () => {
            try {
                await Promise.all([
                    fetchMenus(),
                    fetchCollections()
                ]);
                console.log('Data loading completed');
            } catch (error) {
                console.error('Error loading data:', error);
                toast.error('Failed to load navigation data');
            }
        };

        loadData();

        // Cleanup function
        return () => {
            // Optional: Clear project ID? api.setProjectId(null);
        };
    }, [fetchMenus, fetchCollections]); // Add dependencies to prevent unnecessary re-renders

    // Load navigation when active menu changes
    useEffect(() => {
        if (activeMenu) {
            loadNavigation().catch(error => {
                console.error('Error loading navigation:', error);
                toast.error('Failed to load navigation items');
            });
        }
    }, [activeMenu, loadNavigation]);

    // Handle menu creation
    const handleCreateMenu = useCallback(
        async (data: MenuFormData) => {
            try {
                const response = await navigationApi.createMenu(project.id, data) as any;
                if (response.success) {
                    toast.success(NAVIGATION_MESSAGES.SUCCESS.MENU_CREATED);
                    await fetchMenus(); // Refresh menus
                } else {
                    toast.error(response.message || NAVIGATION_MESSAGES.ERROR.CREATE_FAILED);
                }
            } catch (error) {
                console.error('Menu create error:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.CREATE_FAILED);
            }
        },
        [project.id, fetchMenus]
    );

    // Handle menu deletion
    const handleDeleteMenu = useCallback(
        async (menuKey: string) => {
            if (!confirm(NAVIGATION_MESSAGES.CONFIRM.DELETE_MENU)) return;

            const menu = menus.find((m) => m.key === menuKey);
            if (!menu) return;

            try {
                await navigationApi.deleteMenu(project.id, menu.id);
                toast.success(NAVIGATION_MESSAGES.SUCCESS.MENU_DELETED);
                await fetchMenus(); // Refresh menus
            } catch (error) {
                console.error('Menu delete error:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.DELETE_FAILED);
            }
        },
        [menus, project.id, fetchMenus]
    );

    // Handle item deletion
    const handleDeleteItem = useCallback(
        async (item: NavigationNode) => {
            if (!confirm(NAVIGATION_MESSAGES.CONFIRM.DELETE_ITEM)) return;
            try {
                await deleteItem(item);
            } catch (error) {
                console.error('Item delete error:', error);
            }
        },
        [deleteItem]
    );

    // Save order of navigation items
    const handleSaveOrder = useCallback(async () => {
        if (!activeMenu) return;

        const menu = menus.find((m) => m.key === activeMenu);
        if (!menu) {
            toast.error(NAVIGATION_MESSAGES.ERROR.MENU_NOT_FOUND);
            return;
        }

        try {
            await saveOrder(menu.key);
        } catch (error) {
            console.error('Save order error:', error);
        }
    }, [activeMenu, menus, saveOrder]);

    // Loading state
    if (isLoading) {
        return (
            <AppLayout>
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            </AppLayout>
        );
    }

    // Error state
    if (error) {
        return (
            <AppLayout>
                <div className="text-center py-12">
                    <div className="text-red-500 mb-4">{error}</div>
                    <button
                        onClick={() => {
                            setError(null);
                            fetchMenus().then(r => console.log(r));
                        }}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Qayta urinish
                    </button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title={`${project.name} - Navigation`} />

            <div className="mx-auto max-w-full p-6">
                <PageHeader
                    projectName={project.name}
                    hasActiveMenu={!!activeMenu}
                    hasUnsavedChanges={hasUnsavedChanges}
                    isSaving={isSaving}
                    navigation={navigation}
                    collections={collections}
                    onCreateMenu={handleCreateMenu}
                    createItem={createItem}  // Make sure this is the correct function from useNavigation
                    onSave={handleSaveOrder}
                    onRefresh={fetchMenus}
                    onReset={resetChanges}
                />

                {menus.length > 0 ? (
                    <>
                        <MenuTabs
                            menus={menus.map(menu => ({
                                ...menu,
                                parsedName: parseMenuName(menu.name)
                            }))}
                            activeMenu={activeMenu}
                            onMenuChange={setActiveMenu}
                            onMenuDelete={handleDeleteMenu}
                            canDelete={menus.length > 1}
                        />

                        <UnsavedChangesAlert show={hasUnsavedChanges} />

                        {navigation.length > 0 ? (
                            <NavigationSidebar
                                navigation={navigation}
                                onReorder={handleReorder}
                                onEdit={handleEditItem}
                                onDelete={handleDeleteItem}
                            />
                        ) : (
                            <div className="p-4 text-center text-gray-500">
                                {activeMenu ? 'No navigation items found' : 'Select a menu to view items'}
                            </div>
                        )}
                    </>
                ) : (
                    <NoMenusEmptyState
                        onCreateMenu={handleCreateMenu}
                    />
                )}
            </div>

            <EditItemDialog
                item={editingItem}
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                onSubmit={updateItem}  // Changed from onSave to onSubmit
                collections={collections}
                navigation={navigation}  // Also add the required navigation prop
            />
        </AppLayout>
    );
}
