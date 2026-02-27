import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import ParentSelector from '@/components/navigation/ParentSelector';
import { Plus } from 'lucide-react';

interface Collection {
    id: number;
    name: string;
    slug?: string;
}

import type { NavigationNode, NavigationItemFormData } from '@/pages/Navigation/types';

interface CreateItemDialogProps {
    navigation: NavigationNode[];
    collections?: Collection[];
    onSubmit: (data: NavigationItemFormData) => void;
}

export default function CreateItemDialog({ navigation, collections = [], onSubmit }: CreateItemDialogProps) {
    const [open, setOpen] = useState(false);

    type FormState = {
        titleUz: string;
        titleEn: string;
        titleRu: string;
        descriptionUz: string;
        descriptionEn: string;
        descriptionRu: string;
        url: string;
        parentId: string;
        collectionId: string;
        isActive: boolean;
    };

    const [form, setForm] = useState<FormState>({
        titleUz: '',
        titleEn: '',
        titleRu: '',
        descriptionUz: '',
        descriptionEn: '',
        descriptionRu: '',
        url: '',
        parentId: '',
        collectionId: '',
        isActive: true,
    });

    // Flag: foydalanuvchi URLni qo'lda o'zgartirdimi?
    const [isUrlEdited, setIsUrlEdited] = useState(false);

    const updateField = (key: string, value: string | boolean) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const resetForm = () => {
        setForm({
            titleUz: '',
            titleEn: '',
            titleRu: '',
            descriptionUz: '',
            descriptionEn: '',
            descriptionRu: '',
            url: '',
            parentId: '',
            collectionId: '',
            isActive: true,
        });
        setIsUrlEdited(false);
    };

    // Oddiy slugify funksiyasi (oddiyroq)
    const slugify = (text: string) => {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')  // maxsus belgilarni olib tashlash
            .replace(/\s+/g, '-');     // bo‘sh joylarni tirega almashtirish
    };

    // titleEn o'zgarganda URL avtomatik yangilansin (agar collection tanlanmagan va URL o'zgartirilmagan bo'lsa)
    const handleTitleEnChange = (value: string) => {
        updateField('titleEn', value);

        if (!form.collectionId && !isUrlEdited) {
            const newSlug = slugify(value);
            updateField('url', newSlug);
        }
    };

    // URLni qo'lda o'zgartirsa flagni yoqamiz
    const handleUrlChange = (value: string) => {
        updateField('url', value);
        setIsUrlEdited(true);
    };

    // Collection tanlaganda URLni collection.slug bilan yangilaymiz va flagni true qilamiz
    const handleCollectionChange = (selectedId: string) => {
        updateField('collectionId', selectedId);

        const selectedCollection = collections.find(c => c.id.toString() === selectedId);
        if (selectedCollection && selectedCollection.slug) {
            updateField('url', selectedCollection.slug);
            setIsUrlEdited(true);
        } else {
            // Agar collection tanlanmasa URL ni titleEn asosida yangilashga ruxsat beramiz
            setIsUrlEdited(false);

            // URLni titleEn ga moslab yangilash
            if (form.titleEn) {
                const newSlug = slugify(form.titleEn);
                updateField('url', newSlug);
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            const formData = {
                title: {
                    uz: form.titleUz.trim(),
                    en: form.titleEn.trim() || form.titleUz.trim(),
                    ru: form.titleRu.trim() || form.titleUz.trim(),
                },
                description: !form.parentId && (form.descriptionUz.trim() || form.descriptionEn.trim() || form.descriptionRu.trim()) ? {
                    uz: form.descriptionUz.trim(),
                    en: form.descriptionEn.trim(),
                    ru: form.descriptionRu.trim(),
                } : null,
                url: form.url.trim() === '' ? null : form.url.trim(), // URL nullable
                parent_id: form.parentId ? parseInt(form.parentId, 10) : null,
                collection_id: form.collectionId ? parseInt(form.collectionId, 10) : null,
                is_active: form.isActive,
            };

            console.log('Submitting form data:', formData);

            await Promise.resolve(onSubmit(formData));

            resetForm();
            setOpen(false);
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    const validCollections = collections.filter(c => typeof c.id === "number");

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Yangi element
                </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Yangi element qo‘shish</DialogTitle>
                    <DialogDescription>Majburiy maydonlarni to‘ldiring.</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <ParentSelector
                        navigation={navigation}
                        value={form.parentId}
                        onChange={v => updateField("parentId", v)}
                    />

                    {/* Title and Description fields grouped by language */}
                    
                    {/* O'zbekcha */}
                    <div>
                        <Label htmlFor="titleUz">Nomi (O'zbekcha) *</Label>
                        <Input
                            id="titleUz"
                            value={form.titleUz}
                            onChange={e => updateField('titleUz', e.target.value)}
                            placeholder="Bosh sahifa"
                            required
                        />
                    </div>
                    {!form.parentId && (
                        <div>
                            <Label htmlFor="descriptionUz">Tavsif (O'zbekcha)</Label>
                            <Textarea
                                id="descriptionUz"
                                value={form.descriptionUz}
                                onChange={e => updateField('descriptionUz', e.target.value)}
                                placeholder="Qisqacha tavsif..."
                                rows={3}
                            />
                        </div>
                    )}

                    {/* English */}
                    <div>
                        <Label htmlFor="titleEn">Nomi (English) *</Label>
                        <Input
                            id="titleEn"
                            value={form.titleEn}
                            onChange={e => handleTitleEnChange(e.target.value)}
                            placeholder="Home"
                            required
                        />
                    </div>
                    {!form.parentId && (
                        <div>
                            <Label htmlFor="descriptionEn">Tavsif (English)</Label>
                            <Textarea
                                id="descriptionEn"
                                value={form.descriptionEn}
                                onChange={e => updateField('descriptionEn', e.target.value)}
                                placeholder="Short description..."
                                rows={3}
                            />
                        </div>
                    )}

                    {/* Русский */}
                    <div>
                        <Label htmlFor="titleRu">Nomi (Русский) *</Label>
                        <Input
                            id="titleRu"
                            value={form.titleRu}
                            onChange={e => updateField('titleRu', e.target.value)}
                            placeholder="Главная"
                            required
                        />
                    </div>
                    {!form.parentId && (
                        <div>
                            <Label htmlFor="descriptionRu">Tavsif (Русский)</Label>
                            <Textarea
                                id="descriptionRu"
                                value={form.descriptionRu}
                                onChange={e => updateField('descriptionRu', e.target.value)}
                                placeholder="Краткое описание..."
                                rows={3}
                            />
                        </div>
                    )}


                    {/* URL */}
                    <div>
                        <Label htmlFor="url">URL</Label>
                        <Input
                            id="url"
                            value={form.url}
                            onChange={e => handleUrlChange(e.target.value)}
                            placeholder="about-us"
                        />
                    </div>

                    {/* Collection select */}
                    {validCollections.length > 0 && (
                        <div>
                            <Label htmlFor="collectionId">Kolleksiya</Label>

                            <select
                                id="collectionId"
                                className="mt-1 w-full border rounded-md p-2"
                                value={form.collectionId}
                                onChange={(e) => handleCollectionChange(e.target.value)}
                            >
                                <option value="">Kolleksiyani tanlang</option>
                                {validCollections.map(col => (
                                    <option key={col.id} value={col.id.toString()}>
                                        {col.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Active toggle */}
                    <div className="flex items-center space-x-2 pt-2">
                        <Switch
                            id="is-active"
                            checked={form.isActive}
                            onCheckedChange={(v: boolean) => updateField("isActive", v)}
                        />
                        <Label htmlFor="is-active">
                            {form.isActive ? 'Faol' : 'Nofaol'}
                        </Label>
                    </div>

                    {/* Submit buttons */}
                    <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Bekor qilish
                        </Button>
                        <Button type="submit">
                            Qo‘shish
                        </Button>
                    </div>

                </form>
            </DialogContent>
        </Dialog>
    );
}
