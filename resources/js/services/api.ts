import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

class ApiService {
    private static instance: ApiService;
    private axiosInstance: AxiosInstance;

    private constructor() {
        this.axiosInstance = axios.create({
            baseURL: '/api',
            withCredentials: true,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });

        // Add request interceptor
        this.axiosInstance.interceptors.request.use(
            (config) => {
                const token = localStorage.getItem('auth_token');
                const projectId = localStorage.getItem('current_project_id');

                /* 
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                */

                if (projectId) {
                    config.headers['project-id'] = projectId;
                }

                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        // Add response interceptor
        this.axiosInstance.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    // Only redirect to login if we explicitly attempted to use a token
                    // or if the error indicates a true session failure.
                    // For Inertia apps, session failures are usually handled by Inertia itself.
                    const token = localStorage.getItem('auth_token');
                    if (token) {
                        localStorage.removeItem('auth_token');
                        // Optional: window.location.href = '/login';
                        // But wait - if we have a session, we shouldn't redirect.
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    public static getInstance(): ApiService {
        if (!ApiService.instance) {
            ApiService.instance = new ApiService();
        }
        return ApiService.instance;
    }

    public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.axiosInstance.get<T>(url, config);
        return response.data;
    }

    public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.axiosInstance.post<T>(url, data, config);
        return response.data;
    }

    public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.axiosInstance.put<T>(url, data, config);
        return response.data;
    }

    public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.axiosInstance.delete<T>(url, config);
        return response.data;
    }

    public setAuthToken(token: string | null): void {
        if (token) {
            localStorage.setItem('auth_token', token);
        } else {
            localStorage.removeItem('auth_token');
        }
    }

    public setProjectId(projectId: string | null): void {
        if (projectId) {
            localStorage.setItem('current_project_id', projectId);
        } else {
            localStorage.removeItem('current_project_id');
        }
    }
}

export const api = ApiService.getInstance();
export default api;
