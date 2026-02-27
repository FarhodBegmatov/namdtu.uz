export interface LocalizedText {
    uz: string;
    en?: string;
    ru?: string;
}

export interface NavigationNode {
    id: number;
    title: LocalizedText;
    description?: LocalizedText | null;
    url_uz?: string;
    url_en?: string;
    url_ru?: string;
    parent_id: number | null;
    order: number;
    disabled?: boolean;
    children: NavigationNode[];
}

export interface Menu {
    id: number;
    is_active?: boolean;
    name: string | LocalizedText;
    key: string;
    project_id: number;
    created_at?: string;
    updated_at?: string;
    parsedName?: LocalizedText;
}

export interface Project {
    id: number;
    uuid: string;
    name: string;
    default_locale?: string;
}

export interface FlatNavigationItem {
    id: number;
    parent_id: number | null;
    order: number;
}

export interface FlatSelectItem {
    id: number;
    title: string;
    level: number;
}

export interface NavigationItemFormData {
    title: LocalizedText;
    description?: LocalizedText | null;
    slug?: string;
    url: string | null;
    disabled?: boolean;
    parent_id?: number | null;
    collection_id?: number | null;
    is_active?: boolean;
}

export interface MenuFormData {
    name: LocalizedText;
}

export interface ApiResponse<T = unknown> {
    success: boolean;
    message?: string;
    data?: T;
}

export interface NavigationApiResponse extends ApiResponse {
    data?: NavigationNode[];
}

export interface MenuApiResponse extends ApiResponse {
    menu?: Menu;
}

export interface ValidationResponse {
    valid: boolean;
    errors?: Array<{
        id: number;
        message: string;
        type: 'error' | 'warning' | 'info';
    }>;
    warnings?: Array<{
        id: number;
        message: string;
        type: 'warning' | 'info';
    }>;
}
