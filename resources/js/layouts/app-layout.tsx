import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';
import { type ReactNode } from 'react';

interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    hideSidebar?: boolean;
}

export default function AppLayout({ children, breadcrumbs, hideSidebar = false, ...props }: AppLayoutProps) {
    if (hideSidebar) {
        return (
            <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="flex-1">
                    {children}
                </div>
            </div>
        );
    }

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs} {...props}>
            {children}
        </AppLayoutTemplate>
    );
}
