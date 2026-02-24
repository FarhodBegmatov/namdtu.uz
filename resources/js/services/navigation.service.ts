import api from './api';

class NavigationService {
    private static instance: NavigationService;

    private constructor() { }

    public static getInstance(): NavigationService {
        if (!NavigationService.instance) {
            NavigationService.instance = new NavigationService();
        }
        return NavigationService.instance;
    }

    public async getTree(projectId: string, menuKey: string) {
        // Uses Web route or API?
        // Web: /projects/{project}/navigation/{menuKey}/tree
        // API: /api/projects/{project}/navigation/{menuKey}/tree
        // Let's prefer API for pure data.
        // But Inertia might look for Web.
        // I'll target the API route I verified earlier.
        return api.get<any>(`/api/projects/${projectId}/navigation/${menuKey}/tree`);
    }

    public async updateOrder(projectId: string, menuKey: string, items: any[]) {
        return api.post(`/api/projects/${projectId}/navigation/${menuKey}/reorder`, { items });
    }
}

export const navigationService = NavigationService.getInstance();
export default navigationService;
