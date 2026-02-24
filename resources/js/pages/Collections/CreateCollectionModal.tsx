import { useForm } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import { slugify } from '@/lib/utils';
import api from '@/services/api';
import { Collection, Project } from '@/types';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

import { ParentSelector } from './utils/ParentSelector';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    project: Project;
    collection?: Collection;
    collections?: Collection[];
}

interface Template {
    id: number;
    name: string;
    is_singleton?: boolean;
}

export default function CreateCollectionModal({ open, onOpenChange, project, collection, collections }: Props) {
    if (!project) return null;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: collection?.name ?? '',
        slug: collection?.slug ?? '',
        template_id: collection?.template_id?.toString() ?? '',
        is_singleton: collection?.is_singleton ?? false,
        parent_id: collection?.parent_id?.toString() ?? '',
    });

    const [templates, setTemplates] = useState<Template[]>([]);

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                if (project?.uuid) {
                    // Set project-id header for this request
                    api.setProjectId(project.uuid);
                    console.log('Fetching templates for project:', project.uuid);
                    const data = await api.get<Template[]>('/collections/collection-templates');
                    console.log('Templates fetched:', data);
                    setTemplates(data);
                }
            } catch (error) {
                console.error("Failed to fetch templates:", error);
                setTemplates([]);
            }
        };

        if (open) {
            fetchTemplates();
        }
    }, [open, collection, project?.uuid]);

    // Generate slug from name
    useEffect(() => {
        if (data.name) {
            const generatedSlug = slugify(data.name);
            setData('slug', generatedSlug);
        }
    }, [data.name, setData]);

    // Reset form when modal opens/closes or collection changes
    useEffect(() => {
        if (open) {
            setData({
                name: collection?.name ?? '',
                slug: collection?.slug ?? '',
                template_id: collection?.template_id?.toString() ?? '',
                is_singleton: collection?.is_singleton ?? false,
                parent_id: collection?.parent_id?.toString() ?? '',
            });
        } else {
            reset();
            clearErrors();
        }
    }, [open, collection, setData, reset, clearErrors]);

    // Clear errors whenever modal is opened fresh
    useEffect(() => {
        if (open) {
            clearErrors();
        }
    }, [clearErrors, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const submitData = {
            ...data,
            template_id: data.template_id ? Number(data.template_id) : null,
            parent_id: data.parent_id ? Number(data.parent_id) : null,
        };

        if (collection) {
            // Update existing collection
            put(route('projects.collections.update', [project.id, collection.id]), {
                ...submitData,
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                },
            });
        } else {
            // Create new collection
            post(route('projects.collections.store', project.id), {
                ...submitData,
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                },
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader className='border-b pb-3'>
                    <DialogTitle>{collection ? 'Edit Collection' : 'Create New Collection'}</DialogTitle>
                    <DialogDescription className='sr-only'>
                        Fill in the details below to create a new collection.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Collection Name</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            placeholder="Enter collection name"
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="slug">Slug</Label>
                        <Input
                            id="slug"
                            value={data.slug}
                            onChange={(e) => setData('slug', e.target.value)}
                            required
                            placeholder="Enter collection slug"
                        />
                        <InputError message={errors.slug} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="template">Template</Label>
                        <Select
                            value={data.template_id || "0"}
                            onValueChange={(value) => {
                                setData({
                                    ...data,
                                    template_id: value === "0" ? "" : value,
                                    is_singleton:
                                        templates.find(t => t.id.toString() === value)?.is_singleton ?? false
                                });
                            }}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select a template" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="0">Empty (Custom)</SelectItem>
                                {templates.map((template) => (
                                    <SelectItem key={template.id} value={template.id.toString()}>
                                        {template.name} {template.is_singleton ? '(Singleton)' : ''}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="parent_id">Collection Type / Parent</Label>
                        <ParentSelector 
                            value={data.parent_id} 
                            onChange={(val) => setData('parent_id', val)}
                            collections={collections ?? []}
                            currentCollectionId={collection?.id}
                        />
                        <InputError message={errors.parent_id} />
                    </div>

                    {!collection && (
                        <div className="flex items-start space-x-2 p-4 rounded-md border border-dashed border-gray-600 dark:border-gray-400">
                            <Checkbox
                                id="is_singleton"
                                checked={data.is_singleton}
                                disabled={!!data.template_id}
                                onCheckedChange={(checked) => setData('is_singleton', checked === true)}
                                className='mt-1'
                            />
                            <div className="space-y-1">
                                <Label htmlFor="is_singleton">Single record collection</Label>
                                <p className="text-sm text-muted-foreground">
                                    A single record collection is a collection that can only have one record.
                                </p>
                            </div>
                        </div>
                    )}

                    <DialogFooter className='border-t pt-3'>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {collection ? 'Update Collection' : 'Create Collection'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
