import { LucideIcon } from 'lucide-react';
import React from 'react';

// Ziggy types
export interface ZiggyConfig {
    url: string;
    port: number | null;
    defaults: Record<string, any>;
    routes: Record<string, {
        uri: string;
        methods: Array<'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'>;
        bindings?: Record<string, string>;
    }>;
}

// --- User Types ---
export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles: Role[];
    [key: string]: unknown;
}

export interface Role {
    id: number;
    name: string;
    permissions?: Permission[];
    created_at: string;
    updated_at: string;
}

export interface Permission {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

// --- Project & Collection Types ---
export interface Project {
    id: number;
    uuid: string;
    name: string;
    description: string | null;
    disk: 'public' | 's3';
    default_locale: string;
    locales?: string[];
    settings: Record<string, any> | null;
    public_api: boolean;
    created_at: string;
    updated_at: string;
    collections?: Collection[];
    collections_count?: number;
    assets_count?: number;
    content_count?: number;
}

export interface Collection {
    id: number;
    uuid: string;
    project_id: number;
    name: string;
    slug: string;
    order: number | null;
    description?: string;
    is_singleton?: boolean;
    template_id?: number | null;
    parent_id?: number | null;
    created_at: string;
    updated_at: string;
    fields?: Field[];
}

export interface Field {
    id: number;
    project_id: number;
    collection_id: number;
    name: string;
    label: string;
    type: 'text' | 'longtext' | 'richtext' | 'slug' | 'email' | 'password' |
    'number' | 'enumeration' | 'boolean' | 'color' | 'date' | 'time' |
    'media' | 'relation' | 'json' | string;
    required: boolean;
    order?: number;
    description?: string;
    placeholder?: string;
    validations?: Record<string, any>;
    options?: {
        repeatable?: boolean;
        hideInContentList?: boolean;
        hiddenInAPI?: boolean;
        includeTime?: boolean;
        mode?: 'single' | 'range';
        editor?: {
            type: number;
        };
        enumeration?: {
            list: string[];
        };
        multiple?: boolean;
        relation?: {
            collection: number | null;
            type: number;
        };
        slug?: {
            field: string | null;
            readonly: boolean;
        };
        media?: {
            type: number;
        };
        includeDraft?: boolean;
    };
    created_at: string;
    updated_at: string;
}

// --- Asset Types ---
export interface AssetMetadata {
    width?: number;
    height?: number;
    alt_text?: string;
    title?: string;
    caption?: string;
    description?: string;
    author?: string;
    copyright?: string;
}

export interface AssetFolder {
    id: number;
    uuid: string;
    project_id: number;
    name: string;
    parent_id: number | null;
    created_at: string;
    updated_at: string;
}

export interface Asset {
    id: number;
    uuid: string;
    folder_id: number | null;
    filename: string;
    original_filename: string;
    mime_type: string;
    extension: string;
    size: number;
    disk: string;
    path: string;
    url: string;
    full_url?: string;
    thumbnail_url: string | null;
    formatted_size: string;
    metadata: AssetMetadata | null;
    created_at: string;
    updated_at: string;
}

// --- Content & Filter Types ---
export interface FilterOption {
    label: string;
    value: string;
}

export interface ColumnFilter {
    type: 'select' | 'text' | 'date';
    options?: FilterOption[];
    placeholder?: string;
}

export interface ContentEntry {
    id: number;
    uuid: string;
    status: string;
    created_at: string;
    updated_at: string;
    published_at: string | null;
    creator: { name: string };
    updater: { name: string };
    locale: string;
    [key: string]: any;
}

export interface ColumnDef {
    header: string;
    accessorKey: string;
    cell?: (item: ContentEntry) => React.ReactNode;
    sortable?: boolean;
    align?: "left" | "center" | "right";
    width?: string;
    padding?: string;
    filter?: ColumnFilter;
    visible?: boolean;
}

// --- Inertia & Global Layout Types ---
export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: ZiggyConfig & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface PageProps {
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
        };
    };
    errors: Record<string, string>;
    flash: {
        message?: string;
        success?: string;
        error?: string;
    };
    [key: string]: any;
}

export interface UserCan {
    [key: string]: boolean;
}
