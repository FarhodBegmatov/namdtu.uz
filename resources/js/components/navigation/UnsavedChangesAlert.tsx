import { AlertCircle, Info, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { NAVIGATION_MESSAGES } from '@/pages/Navigation/constants';

interface UnsavedChangesAlertProps {
    show: boolean;
    message?: string;
    variant?: 'warning' | 'info' | 'danger';
    onDismiss?: () => void;
    dismissible?: boolean;
    showIcon?: boolean;
    className?: string;
}

export default function UnsavedChangesAlert({
                                                show,
                                                message,
                                                variant = 'warning',
                                                onDismiss,
                                                dismissible = false,
                                                showIcon = true,
                                                className = '',
                                            }: UnsavedChangesAlertProps) {
    const [isDismissed, setIsDismissed] = useState(false);

    if (!show || isDismissed) return null;

    const handleDismiss = () => {
        setIsDismissed(true);
        onDismiss?.();
    };

    const variantStyles = {
        warning: {
            container: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800',
            text: 'text-yellow-800 dark:text-yellow-200',
            icon: 'text-yellow-600 dark:text-yellow-400',
        },
        info: {
            container: 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800',
            text: 'text-blue-800 dark:text-blue-200',
            icon: 'text-blue-600 dark:text-blue-400',
        },
        danger: {
            container: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800',
            text: 'text-red-800 dark:text-red-200',
            icon: 'text-red-600 dark:text-red-400',
        },
    };

    const styles = variantStyles[variant];
    const displayMessage = message || NAVIGATION_MESSAGES.INFO.UNSAVED_CHANGES;

    const IconComponent = variant === 'warning' ? AlertCircle : Info;

    return (
        <div
            className={`
                mb-4 rounded-lg border p-4
                ${styles.container}
                ${className}
                animate-in fade-in slide-in-from-top-2 duration-300
            `}
            role="alert"
            aria-live="polite"
        >
            <div className="flex items-start gap-3">
                {/* Icon */}
                {showIcon && (
                    <div className={`flex-shrink-0 ${styles.icon}`}>
                        <IconComponent className="h-5 w-5" />
                    </div>
                )}

                {/* Content */}
                <div className="flex-1">
                    <p className={`text-sm font-medium ${styles.text}`}>
                        {displayMessage}
                    </p>
                </div>

                {/* Dismiss Button */}
                {dismissible && (
                    <button
                        onClick={handleDismiss}
                        className={`
                            flex-shrink-0 rounded-md p-1.5
                            ${styles.text}
                            hover:bg-black/5 dark:hover:bg-white/10
                            focus:outline-none focus:ring-2 focus:ring-offset-2
                            transition-colors
                        `}
                        aria-label="Dismiss alert"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        </div>
    );
}

/**
 * Alternative: Sticky Alert (always visible at top)
 */
export function StickyUnsavedChangesAlert({ show }: { show: boolean }) {
    if (!show) return null;

    return (
        <div
            className="sticky top-0 z-10 border-b border-yellow-200 bg-yellow-50 px-4 py-3 dark:border-yellow-800 dark:bg-yellow-900/20"
            role="alert"
        >
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        {NAVIGATION_MESSAGES.INFO.UNSAVED_CHANGES}
                    </p>
                </div>
            </div>
        </div>
    );
}

/**
 * Alternative: Inline Alert with Actions
 */
export function InlineUnsavedChangesAlert({
                                              show,
                                              onSave,
                                              onReset,
                                          }: {
    show: boolean;
    onSave?: () => void;
    onReset?: () => void;
}) {
    if (!show) return null;

    return (
        <div
            className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20"
            role="alert"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
                    <div>
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                            Saqlanmagan o'zgarishlar
                        </p>
                        <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
                            O'zgarishlaringiz saqlanmagan. Davom etishdan oldin saqlang yoki bekor qiling.
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                {(onSave || onReset) && (
                    <div className="flex gap-2">
                        {onReset && (
                            <Button
                                onClick={onReset}
                                variant="ghost"
                                size="sm"
                                className="h-8 text-yellow-800 hover:bg-yellow-100 dark:text-yellow-200 dark:hover:bg-yellow-900/40"
                            >
                                Bekor qilish
                            </Button>
                        )}
                        {onSave && (
                            <Button
                                onClick={onSave}
                                size="sm"
                                className="h-8 bg-yellow-600 text-white hover:bg-yellow-700 dark:bg-yellow-700 dark:hover:bg-yellow-800"
                            >
                                Saqlash
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
