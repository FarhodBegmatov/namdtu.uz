import React from 'react';
import { Label } from '@/components/ui/label';
import { Home, ChevronRight } from 'lucide-react';
import { flattenNavigationForSelect } from '@/pages/Navigation/utils/navigationUtils';
import type { NavigationNode } from '@/pages/Navigation/types';

interface ParentSelectorProps {
    navigation: NavigationNode[];
    value: string;
    onChange: (value: string) => void;
    excludeId?: number;
    label?: string;
    description?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    showHierarchy?: boolean;
    className?: string;
}

export default function ParentSelector({
                                           navigation,
                                           value,
                                           onChange,
                                           excludeId,
                                           label = 'Asosiy element (ixtiyoriy)',
                                           description = 'Agar element boshqa element ichida bo\'lishi kerak bo\'lsa, asosiy elementni tanlang',
                                           placeholder = '🏠 Asosiy element sifatida',
                                           required = false,
                                           disabled = false,
                                           showHierarchy = true,
                                           className = '',
                                       }: ParentSelectorProps) {
    const flatItems = flattenNavigationForSelect(navigation).filter(
        (item) => !excludeId || item.id !== excludeId
    );

    // Don't show if there are no items to select
    if (navigation.length === 0) return null;

    return (
        <div className={className}>
            <Label htmlFor="parent" className="mb-2 block">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </Label>

            <select
                id="parent"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                required={required}
                className={`
                    flex h-10 w-full items-center justify-between rounded-md border
                    border-input bg-background px-3 py-2 text-sm
                    ring-offset-background
                    focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                    disabled:cursor-not-allowed disabled:opacity-50
                    dark:bg-gray-800 dark:border-gray-700
                `}
            >
                <option value="">{placeholder}</option>
                {flatItems.map((item) => (
                    <option key={item.id} value={item.id.toString()}>
                        {showHierarchy && '\u00A0\u00A0'.repeat(item.level)}
                        {showHierarchy && item.level > 0 && '└─ '}
                        {item.title}
                    </option>
                ))}
            </select>

            {description && (
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}

            {flatItems.length === 0 && (
                <p className="mt-2 text-xs text-yellow-600 dark:text-yellow-400">
                    Hozircha boshqa elementlar mavjud emas
                </p>
            )}
        </div>
    );
}

/**
 * Enhanced Parent Selector with visual hierarchy
 */
export function VisualParentSelector({
                                         navigation,
                                         value,
                                         onChange,
                                         excludeId,
                                         label = 'Asosiy element',
                                         description,
                                     }: Omit<ParentSelectorProps, 'showHierarchy'>) {
    const flatItems = flattenNavigationForSelect(navigation).filter(
        (item) => !excludeId || item.id !== excludeId
    );

    if (navigation.length === 0) return null;

    return (
        <div>
            <Label htmlFor="parent-visual" className="mb-3 block">
                {label}
            </Label>

            <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800">
                {/* Root Option */}
                <label
                    className={`
                        flex cursor-pointer items-center gap-3 rounded-md p-3
                        transition-colors hover:bg-gray-100 dark:hover:bg-gray-700
                        ${!value ? 'bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/20' : 'bg-white dark:bg-gray-900'}
                    `}
                >
                    <input
                        type="radio"
                        name="parent-visual"
                        value=""
                        checked={!value}
                        onChange={(e) => onChange(e.target.value)}
                        className="h-4 w-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                    <Home className="h-5 w-5 text-gray-500" />
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                        Asosiy element
                    </span>
                </label>

                {/* Nested Options */}
                {flatItems.length > 0 && (
                    <div className="space-y-1">
                        {flatItems.map((item) => (
                            <label
                                key={item.id}
                                className={`
                                    flex cursor-pointer items-center gap-3 rounded-md p-3
                                    transition-colors hover:bg-gray-100 dark:hover:bg-gray-700
                                    ${value === item.id.toString() ? 'bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-900/20' : 'bg-white dark:bg-gray-900'}
                                `}
                                style={{ paddingLeft: `${(item.level + 1) * 12 + 12}px` }}
                            >
                                <input
                                    type="radio"
                                    name="parent-visual"
                                    value={item.id.toString()}
                                    checked={value === item.id.toString()}
                                    onChange={(e) => onChange(e.target.value)}
                                    className="h-4 w-4 text-blue-600 focus:ring-2 focus:ring-blue-500"
                                />
                                {item.level > 0 && (
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                )}
                                <span className="text-sm text-gray-900 dark:text-gray-100">
                                    {item.title}
                                </span>
                            </label>
                        ))}
                    </div>
                )}
            </div>

            {description && (
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {description}
                </p>
            )}
        </div>
    );
}

/**
 * Compact Parent Selector (inline)
 */
export function CompactParentSelector({
                                          navigation,
                                          value,
                                          onChange,
                                          excludeId,
                                          placeholder = 'Asosiy',
                                      }: Pick<ParentSelectorProps, 'navigation' | 'value' | 'onChange' | 'excludeId' | 'placeholder'>) {
    const flatItems = flattenNavigationForSelect(navigation).filter(
        (item) => !excludeId || item.id !== excludeId
    );

    if (navigation.length === 0) return null;

    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-8 rounded-md border border-gray-300 bg-white px-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
        >
            <option value="">{placeholder}</option>
            {flatItems.map((item) => (
                <option key={item.id} value={item.id.toString()}>
                    {'\u00A0\u00A0'.repeat(item.level)}
                    {item.level > 0 && '└─ '}
                    {item.title}
                </option>
            ))}
        </select>
    );
}

/**
 * Parent Selector with search functionality
 */
export function SearchableParentSelector({
                                             navigation,
                                             value,
                                             onChange,
                                             excludeId,
                                             label = 'Asosiy element',
                                         }: Omit<ParentSelectorProps, 'showHierarchy'>) {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);

    const flatItems = flattenNavigationForSelect(navigation).filter(
        (item) => !excludeId || item.id !== excludeId
    );

    const filteredItems = flatItems.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedItem = flatItems.find((item) => item.id.toString() === value);

    if (navigation.length === 0) return null;

    return (
        <div className="relative">
            <Label htmlFor="parent-search" className="mb-2 block">
                {label}
            </Label>

            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
            >
                <span className={selectedItem ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500'}>
                    {selectedItem ? selectedItem.title : '🏠 Asosiy element'}
                </span>
                <ChevronRight className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <input
                        type="text"
                        placeholder="Qidirish..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full border-b border-gray-200 p-2 text-sm focus:outline-none dark:border-gray-700 dark:bg-gray-800"
                    />
                    <div className="max-h-60 overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => {
                                onChange('');
                                setIsOpen(false);
                            }}
                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            🏠 Asosiy element
                        </button>
                        {filteredItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    onChange(item.id.toString());
                                    setIsOpen(false);
                                }}
                                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
                                style={{ paddingLeft: `${(item.level + 1) * 12 + 12}px` }}
                            >
                                {item.level > 0 && '└─ '}
                                {item.title}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
