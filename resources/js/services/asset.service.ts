import api from './api';

export interface AssetFilters {
    search?: string;
    type?: string;
    sort?: string;
    page?: number;
    per_page?: number;
}

class AssetService {
    private static instance: AssetService;

    private constructor() { }

    public static getInstance(): AssetService {
        if (!AssetService.instance) {
            AssetService.instance = new AssetService();
        }
        return AssetService.instance;
    }

    public async getFiles(projectId: string, filters: AssetFilters = {}) {
        // API endpoint: /api/files (requires header project-id)
        // Or Web endpoint?
        // AssetController (Api) was refactored.
        // Let's use API endpoint for files if possible, or Web if Inertia needs it.
        // `api.ts` interceptor adds `project-id` header.

        return api.get<any>('/api/files', {
            params: filters
        });
    }

    public async deleteFile(identifier: string) {
        return api.delete(`/api/files/${identifier}`);
    }
}

export const assetService = AssetService.getInstance();
export default assetService;
