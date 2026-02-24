// navigationApi.ts
import api from '@/services/api';

export const navigationApi = {
    // Get all menus for a project
    getMenus: async (projectId: number) => {
        // Headers are handled by api interceptor using localStorage 'current_project_id' usually.
        // BUT 'current_project_id' might not be set if we just loaded the page from Inertia prop.
        // We should ensure the interceptor has the ID, OR pass it.
        // The `api` service allows setting project ID: api.setProjectId().
        // In Index.tsx, we should set it.
        // OR we can pass headers explicitly config? `api.get(url, { headers: ... })`.
        // Ideally, `Index.tsx` sets the context.
        return api.get(`/projects/${projectId}/navigation/menus`);
    },

    // Create a new menu
    createMenu: async (projectId: number, data: any) => {
        return api.post(`/projects/${projectId}/navigation/menus`, data);
    },

    // Update a menu
    updateMenu: async (projectId: number, menuId: number, data: any) => {
        return api.put(`/projects/${projectId}/navigation/menus/${menuId}`, data);
    },

    // Delete a menu
    deleteMenu: async (projectId: number, menuId: number) => {
        return api.delete(`/projects/${projectId}/navigation/menus/${menuId}`);
    },

    // Get navigation tree for a menu
    getTree: async (projectId: number | string, menuKey: string | number) => {
        return api.get(`/projects/${projectId}/navigation/${menuKey}/tree`);
    },

    // Reorder navigation items
    reorder: async (projectId: number | string, items: any[], menuKey: string) => {
        return api.post(`/projects/${projectId}/navigation/${menuKey}/reorder`, { items });
    },

    // Create a new navigation item
    createItem: async (projectId: number | string, data: any) => {
        return api.post(`/projects/${projectId}/navigation/items`, data);
    },

    // Update an existing navigation item
    updateItem: async (projectId: number | string, itemId: number, data: any) => {
        return api.put(`/projects/${projectId}/navigation/items/${itemId}`, data);
    },

    // Delete a navigation item
    deleteItem: async (projectId: number | string, itemId: number) => {
        return api.delete(`/projects/${projectId}/navigation/items/${itemId}`);
    }
};
