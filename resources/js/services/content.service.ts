import axios from 'axios';

export interface ContentFilters {
    state?: 'published' | 'draft' | 'trashed' | 'all';
    status?: 'published' | 'draft' | 'trashed' | 'all'; // Helper alias
    search?: string;
    page?: number;
    per_page?: number;
    sort?: string;
    direction?: 'asc' | 'desc';
    [key: string]: any;
}

class ContentService {
    private static instance: ContentService;
    private axiosInstance;

    private constructor() {
        this.axiosInstance = axios.create({
            baseURL: '/', // Web routes
            withCredentials: true,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
    }

    public static getInstance(): ContentService {
        if (!ContentService.instance) {
            ContentService.instance = new ContentService();
        }
        return ContentService.instance;
    }

    /**
     * Fetch content entries for a collection
     */
    public async getEntries(
        projectId: string, 
        collectionId: number | string, 
        params: ContentFilters = {}
    ) {
        const queryParams = { ...params };
        
        // Map 'status' to 'filter_status' for Web Controller search
        if (params.status && !queryParams.filter_status) {
             queryParams.filter_status = params.status;
        }

        const response = await this.axiosInstance.get<any>(`/projects/${projectId}/collections/${collectionId}/content/search`, {
            params: queryParams
        });
        return response.data;
    }

    /**
     * Delete multiple entries
     */
    public async deleteEntries(projectId: string | number, collectionId: number | string, entryIds: (number|string)[]) {
        if (entryIds.length === 0) return;
        
        const requests = entryIds.map(id => 
            this.axiosInstance.delete(`/projects/${projectId}/collections/${collectionId}/content/${id}`)
        );
        return Promise.all(requests);
    }
    
    /**
     * Force delete multiple entries
     */
    public async forceDeleteEntries(projectId: string | number, collectionId: number | string, entryIds: (number|string)[]) {
        if (entryIds.length === 0) return;
        
        const requests = entryIds.map(id => 
            this.axiosInstance.delete(`/projects/${projectId}/collections/${collectionId}/content/${id}/force`)
        );
        return Promise.all(requests);
    }

    /**
     * Restore multiple entries
     */
    public async restoreEntries(projectId: string | number, collectionId: number | string, entryIds: (number|string)[]) {
        if (entryIds.length === 0) return;
        
        const requests = entryIds.map(id => 
            this.axiosInstance.put(`/projects/${projectId}/collections/${collectionId}/content/${id}/restore`)
        );
        return Promise.all(requests);
    }
}

export const contentService = ContentService.getInstance();
export default contentService;
