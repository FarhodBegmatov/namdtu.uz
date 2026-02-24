import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Menu, Plus } from 'lucide-react';
import React, { useState } from 'react';
import type { MenuFormData } from '@/pages/Navigation/types';

interface CreateMenuDialogProps {
    onSubmit: (data: MenuFormData) => void;
    triggerVariant?: 'default' | 'outline' | 'ghost';
    triggerSize?: 'default' | 'sm' | 'lg' | 'icon';
    triggerLabel?: string;
}

export default function CreateMenuDialog({
                                             onSubmit,
                                             triggerVariant = 'outline',
                                             triggerSize = 'sm',
                                             triggerLabel = 'Yangi menyu',
                                         }: CreateMenuDialogProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const resetForm = () => {
        setName('');
        setIsSubmitting(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // Faqat bitta til (uz) bilan yuborish
            onSubmit({
                name: {
                    uz: name.trim(),
                },
            });
            setOpen(false);
            resetForm();
        } catch (error) {
            console.error('Error in CreateMenuDialog:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen && !isSubmitting) {
            resetForm();
        }
        setOpen(newOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant={triggerVariant} size={triggerSize}>
                    <Menu className="mr-2 h-4 w-4" />
                    {triggerLabel}
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Menu className="h-5 w-5" />
                        Yangi menyu yaratish
                    </DialogTitle>
                    <DialogDescription>
                        Yangi navigatsiya menyusini yarating.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="flex items-center gap-1">
                            Menyu nomi <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Asosiy menyu"
                            required
                            disabled={isSubmitting}
                            autoFocus
                            className="w-full"
                        />
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Menu uchun noyob nom kiriting
                        </p>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isSubmitting}
                        >
                            Bekor qilish
                        </Button>
                        <Button type="submit" disabled={!name.trim() || isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    Yaratilmoqda...
                                </>
                            ) : (
                                <>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Yaratish
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Compact version - Icon button only
 */
export function CompactCreateMenuDialog({ onSubmit }: { onSubmit: (data: MenuFormData) => void }) {
    return (
        <CreateMenuDialog
            onSubmit={onSubmit}
            triggerVariant="ghost"
            triggerSize="icon"
            triggerLabel=""
        />
    );
}
