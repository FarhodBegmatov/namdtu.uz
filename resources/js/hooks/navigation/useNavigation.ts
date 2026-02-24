import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { navigationApi } from '@/pages/Navigation/services/navigationApi';
import { normalizeNavigationNode, areNavigationTreesEqual, prepareForSave } from '@/pages/Navigation/utils/navigationUtils';
import { NAVIGATION_MESSAGES } from '@/pages/Navigation/constants';
import type { NavigationNode, NavigationItemFormData } from '@/pages/Navigation/types';

interface UseNavigationProps {
    projectId: number;
    initialNavigation: NavigationNode[];
    activeMenu: string | null;
}

interface UseNavigationReturn {
    navigation: NavigationNode[];
    originalNavigation: NavigationNode[];
    hasUnsavedChanges: boolean;
    editingItem: NavigationNode | null;
    editDialogOpen: boolean;
    isLoading: boolean;
    isSaving: boolean;
    setEditDialogOpen: (open: boolean) => void;
    loadNavigation: () => Promise<void>;
    saveOrder: (menuKey: string | number) => Promise<void>;
    createItem: (data: NavigationItemFormData) => Promise<void>;
    updateItem: (data: NavigationItemFormData) => Promise<void>;
    deleteItem: (item: NavigationNode) => Promise<void>;
    handleReorder: (newNodes: NavigationNode[]) => void;
    handleEditItem: (item: NavigationNode) => void;
    resetChanges: () => void;
    refreshNavigation: () => Promise<void>;
}

/**
 * Custom hook for managing navigation state and operations
 */
export const useNavigation = ({
    projectId,
    initialNavigation,
    activeMenu,
}: UseNavigationProps): UseNavigationReturn => {
    // State management
    const [navigation, setNavigation] = useState<NavigationNode[]>(
        (initialNavigation || []).map(normalizeNavigationNode)
    );
    const [originalNavigation, setOriginalNavigation] = useState<NavigationNode[]>(
        (initialNavigation || []).map(normalizeNavigationNode)
    );
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [editingItem, setEditingItem] = useState<NavigationNode | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    /**
     * Update navigation when state is synced
     */
    const syncNavigationState = useCallback((newNavigation: any) => {
        const nodes = Array.isArray(newNavigation) ? newNavigation : [];
        const normalizedData = nodes.map(normalizeNavigationNode);
        setNavigation(normalizedData);
        setOriginalNavigation(normalizedData);
        setHasUnsavedChanges(false);
    }, []);

    /**
     * Load navigation tree from API
     */
    const loadNavigation = useCallback(async () => {
        if (!activeMenu) {
            console.warn('No active menu selected');
            setNavigation([]);
            setOriginalNavigation([]);
            return;
        }

        console.log('Loading navigation for menu key:', activeMenu);

        setIsLoading(true);
        try {
            // Pass the menu key directly to the API
            const response = await navigationApi.getTree(projectId, activeMenu) as any;
            console.log('Navigation response received:', response);

            if (response.success && response.data?.items) {
                syncNavigationState(response.data.items);
            } else if (Array.isArray(response)) {
                // Fallback for direct array response
                syncNavigationState(response);
            }
        } catch (error) {
            console.error('Error loading navigation:', error);
            toast.error(NAVIGATION_MESSAGES.ERROR.LOAD_FAILED);
            setNavigation([]);
            setOriginalNavigation([]);
        } finally {
            setIsLoading(false);
        }
    }, [activeMenu, projectId, syncNavigationState]);

    /**
     * Check for unsaved changes whenever navigation changes
     */
    useEffect(() => {
        const hasChanges = !areNavigationTreesEqual(navigation, originalNavigation);
        setHasUnsavedChanges(hasChanges);
    }, [navigation, originalNavigation]);

    /**
     * Save navigation order to backend
     */
    const saveOrder = useCallback(
        async (menuKey: string | number): Promise<void> => {
            if (!menuKey) {
                toast.error(NAVIGATION_MESSAGES.ERROR.SELECT_MENU_FIRST);
                return;
            }

            setIsSaving(true);
            try {
                // Prepare the nested structure with proper order and parent_ids
                const itemsToSave = prepareForSave(navigation);
                console.log('Saving order with items:', itemsToSave);

                const response = await navigationApi.reorder(projectId, itemsToSave, menuKey.toString()) as any;
                console.log('Save order response:', response);

                if (response.success) {
                    // If the backend returns the updated structure, use it
                    // Otherwise, we'll just reload the navigation to be safe
                    if (response.data) {
                        const newNavigation = Array.isArray(response.data)
                            ? response.data.map(normalizeNavigationNode)
                            : navigation;
                        syncNavigationState(newNavigation);
                    } else {
                        // If no data returned, reload the navigation
                        await loadNavigation();
                    }
                    toast.success(NAVIGATION_MESSAGES.SUCCESS.ORDER_SAVED);
                } else {
                    toast.error(response.message || NAVIGATION_MESSAGES.ERROR.SAVE_FAILED);
                }
            } catch (error) {
                console.error('Error saving order:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.SAVE_FAILED);
                throw error;
            } finally {
                setIsSaving(false);
            }
        },
        [activeMenu, navigation, projectId, syncNavigationState]
    );


    /**
     * Create new navigation item
     */
    const createItem = useCallback(
        async (data: NavigationItemFormData): Promise<void> => {
            if (!activeMenu) {
                toast.error(NAVIGATION_MESSAGES.ERROR.SELECT_MENU_FIRST);
                return;
            }

            try {
                const response = await navigationApi.createItem(projectId, {
                    menu: activeMenu,
                    ...data,
                }) as any;

                if (response.success && response.data) {
                    // Handle both single node and array responses
                    const nodes = Array.isArray(response.data) ? response.data : [response.data];
                    syncNavigationState(nodes);
                    toast.success(NAVIGATION_MESSAGES.SUCCESS.ITEM_CREATED);
                }
            } catch (error) {
                console.error('Error creating item:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.CREATE_FAILED);
            }
        },
        [activeMenu, projectId, syncNavigationState]
    );

    /**
     * Update navigation item
     */
    const updateItem = useCallback(
        async (data: NavigationItemFormData): Promise<void> => {
            if (!editingItem) {
                console.log('No editing item set');
                return;
            }

            try {
                console.log('Updating item', editingItem.id, 'with data', data);
                const response = await navigationApi.updateItem(projectId, editingItem.id, data) as any;
                console.log('Update response:', response);

                if (response.success && response.data) {
                    // Handle both single node and array responses
                    const nodes = Array.isArray(response.data) ? response.data : [response.data];
                    syncNavigationState(nodes);
                    toast.success(NAVIGATION_MESSAGES.SUCCESS.ITEM_UPDATED);
                    setEditingItem(null);
                } else {
                    toast.error(response.message || NAVIGATION_MESSAGES.ERROR.UPDATE_FAILED);
                }
            } catch (error) {
                console.error('Error updating item:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.UPDATE_FAILED);
            }
        },
        [editingItem, projectId, syncNavigationState]
    );


    /**
     * Delete navigation item
     */
    const deleteItem = useCallback(
        async (item: NavigationNode): Promise<void> => {
            try {
                const response = await navigationApi.deleteItem(projectId, item.id) as any;

                if (response.success) {
                    const newNavigation = response.data
                        ? response.data.map(normalizeNavigationNode)
                        : navigation.filter((n) => n.id !== item.id);
                    syncNavigationState(newNavigation);
                    toast.success(NAVIGATION_MESSAGES.SUCCESS.ITEM_DELETED);
                } else {
                    toast.error(response.message || NAVIGATION_MESSAGES.ERROR.DELETE_FAILED);
                    throw new Error(response.message || NAVIGATION_MESSAGES.ERROR.DELETE_FAILED);
                }
            } catch (error) {
                console.error('Error deleting item:', error);
                toast.error(NAVIGATION_MESSAGES.ERROR.DELETE_FAILED);
                throw error;
            }
        },
        [navigation, projectId, syncNavigationState]
    );

    /**
     * Handle drag and drop reorder
     */
    const handleReorder = useCallback((newNodes: NavigationNode[]): void => {
        setNavigation(newNodes);
    }, []);

    /**
     * Handle edit item click
     */
    const handleEditItem = useCallback((item: NavigationNode): void => {
        setEditingItem(item);
        setEditDialogOpen(true);
    }, []);

    /**
     * Reset changes to original state
     */
    const resetChanges = useCallback((): void => {
        setNavigation([...originalNavigation]);
        setHasUnsavedChanges(false);
        toast.info('Barcha o\'zgarishlar bekor qilindi');
    }, [originalNavigation]);

    /**
     * Refresh navigation from server (force reload)
     */
    const refreshNavigation = useCallback(async (): Promise<void> => {
        await loadNavigation();
        toast.success('Navigation yangilandi');
    }, [loadNavigation]);

    return {
        navigation,
        originalNavigation,
        hasUnsavedChanges,
        editingItem,
        editDialogOpen,
        isLoading,
        isSaving,
        setEditDialogOpen,
        loadNavigation,
        saveOrder,
        createItem,
        updateItem,
        deleteItem,
        handleReorder,
        handleEditItem,
        resetChanges,
        refreshNavigation,
    };
};

/**
 * Hook for navigation validation
 */
export const useNavigationValidation = (navigation: NavigationNode[]) => {
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [isValid, setIsValid] = useState(true);

    useEffect(() => {
        const errors: string[] = [];
        const ids = new Set<number>();

        const validateNode = (node: NavigationNode) => {
            if (ids.has(node.id)) {
                errors.push(`Duplicate ID: ${node.id}`);
            }
            ids.add(node.id);

            if (!node.title?.uz) {
                errors.push(`Missing Uzbek title for item ${node.id}`);
            }

            if (node.children) {
                node.children.forEach(validateNode);
            }
        };

        navigation.forEach(validateNode);

        setValidationErrors(errors);
        setIsValid(errors.length === 0);
    }, [navigation]);

    return { isValid, validationErrors };
};

/**
 * Hook for navigation statistics
 */
export const useNavigationStats = (navigation: NavigationNode[]) => {
    const [stats, setStats] = useState({
        totalItems: 0,
        maxDepth: 0,
        itemsWithChildren: 0,
        itemsWithoutUrls: 0,
    });

    useEffect(() => {
        let totalItems = 0;
        let maxDepth = 0;
        let itemsWithChildren = 0;
        let itemsWithoutUrls = 0;

        const traverse = (nodes: NavigationNode[], depth: number) => {
            maxDepth = Math.max(maxDepth, depth);
            nodes.forEach((node) => {
                totalItems++;
                if (node.children && node.children.length > 0) {
                    itemsWithChildren++;
                    traverse(node.children, depth + 1);
                }
                if (!node.url_uz && !node.url_en && !node.url_ru) {
                    itemsWithoutUrls++;
                }
            });
        };

        traverse(navigation, 0);

        setStats({
            totalItems,
            maxDepth,
            itemsWithChildren,
            itemsWithoutUrls,
        });
    }, [navigation]);

    return stats;
};

/**
 * Hook for undo/redo functionality
 */
export const useNavigationHistory = (initialNavigation: NavigationNode[]) => {
    const [history, setHistory] = useState<NavigationNode[][]>([initialNavigation]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const addToHistory = useCallback((newState: NavigationNode[]) => {
        setHistory((prev) => {
            const newHistory = prev.slice(0, currentIndex + 1);
            newHistory.push(newState);
            // Keep only last 50 states
            if (newHistory.length > 50) {
                newHistory.shift();
            }
            return newHistory;
        });
        setCurrentIndex((prev) => Math.min(prev + 1, 49));
    }, [currentIndex]);

    const undo = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
            return history[currentIndex - 1];
        }
        return null;
    }, [currentIndex, history]);

    const redo = useCallback(() => {
        if (currentIndex < history.length - 1) {
            setCurrentIndex((prev) => prev + 1);
            return history[currentIndex + 1];
        }
        return null;
    }, [currentIndex, history]);

    const canUndo = currentIndex > 0;
    const canRedo = currentIndex < history.length - 1;

    return { addToHistory, undo, redo, canUndo, canRedo };
};

export default useNavigation;
