import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea'; // <-- Textarea ni import qildik
import ParentSelector from '@/components/navigation/ParentSelector';
import { Switch } from '@/components/ui/switch';
import type { NavigationNode, NavigationItemFormData } from '@/pages/Navigation/types';

interface Collection {
    id: number;
    name: string;
    slug?: string;
}

interface EditItemDialogProps {
    item: NavigationNode | null;
    navigation: NavigationNode[];
    collections?: Collection[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: NavigationItemFormData) => void;
}

export default function EditItemDialog({
    item,
    navigation,
    collections = [],
    open,
    onOpenChange,
    onSubmit,
}: EditItemDialogProps) {
    const [titleUz, setTitleUz] = useState('');
    const [titleEn, setTitleEn] = useState('');
    const [titleRu, setTitleRu] = useState('');
    const [descriptionUz, setDescriptionUz] = useState('');
    const [descriptionEn, setDescriptionEn] = useState('');
    const [descriptionRu, setDescriptionRu] = useState('');
    const [slug, setSlug] = useState('');
    const [url, setUrl] = useState('');
    const [parentId, setParentId] = useState<string>('');
    const [collectionId, setCollectionId] = useState<string>('');
    const [isActive, setIsActive] = useState(true);

    // Flag: foydalanuvchi Slugni qo'lda o'zgartirdimi?
    const [isSlugEdited, setIsSlugEdited] = useState(false);

    useEffect(() => {
        if (item) {
            setTitleUz(item.title.uz || '');
            setTitleEn(item.title.en || '');
            setTitleRu(item.title.ru || '');
            setDescriptionUz(item.description?.uz || '');
            setDescriptionEn(item.description?.en || '');
            setDescriptionRu(item.description?.ru || '');

            // Slug va URL ni ajratish
            const urlUz = item.url_uz || '';
            if (urlUz.startsWith('/uz/')) {
                setSlug(urlUz.replace(/^\/uz\//, ''));
                setUrl('');
            } else {
                setSlug('');
                setUrl(urlUz);
            }

            setParentId(item.parent_id ? item.parent_id.toString() : '');
            setIsActive(item.disabled !== undefined ? !item.disabled : true);
            setCollectionId('collection_id' in item && item.collection_id ? item.collection_id.toString() : '');
            setIsSlugEdited(false);
        } else {
            setTitleUz('');
            setTitleEn('');
            setTitleRu('');
            setDescriptionUz('');
            setDescriptionEn('');
            setDescriptionRu('');
            setSlug('');
            setUrl('');
            setParentId('');
            setIsActive(true);
            setCollectionId('');
            setIsSlugEdited(false);
        }
    }, [item]);

    // Oddiy slugify funksiyasi (oddiyroq)
    const slugify = (text: string) => {
        return text
            .toString()
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')  // maxsus belgilarni olib tashlash
            .replace(/[\s_-]+/g, '-')  // bo‘sh joy va pastki chiziqni tirega almashtirish
            .replace(/^-+|-+$/g, '');  // boshidagi va oxiridagi tirelarni olib tashlash
    };

    const handleTitleUzChange = (value: string) => {
        setTitleUz(value);
        if (!isSlugEdited) {
            setSlug(slugify(value));
        }
    };

    const validCollections = collections.filter(c => c && typeof c.id === 'number');

    const handleCollectionChange = (selectedId: string) => {
        setCollectionId(selectedId);
        const selectedCollection = collections.find(c => c.id.toString() === selectedId);
        if (selectedCollection?.slug) {
            setUrl(selectedCollection.slug);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            title: { uz: titleUz, en: titleEn, ru: titleRu },
            description: !parentId && (descriptionUz || descriptionEn || descriptionRu) ? {
                uz: descriptionUz,
                en: descriptionEn,
                ru: descriptionRu,
            } : null,
            slug: slug.trim(),
            url: url.trim() === '' ? null : url.trim(),
            parent_id: parentId && parentId !== '' ? parseInt(parentId, 10) : undefined,
            collection_id: collectionId && collectionId !== '' ? parseInt(collectionId, 10) : undefined,
            is_active: isActive,
        });
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[525px]">
                <DialogHeader>
                    <DialogTitle>Elementni tahrirlash</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        <ParentSelector
                            navigation={navigation}
                            value={parentId}
                            onChange={setParentId}
                            excludeId={item?.id}
                        />

                        {/* Title fields */}
                        <div className="grid gap-2">
                            <Label htmlFor="titleUz">Nomi (O&apos;zbekcha) *</Label>
                            <Input
                                id="titleUz"
                                value={titleUz}
                                onChange={(e) => handleTitleUzChange(e.target.value)}
                                placeholder="Aloqa"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="title-en">Nomi (English) *</Label>
                            <Input
                                id="title-en"
                                value={titleEn}
                                onChange={(e) => setTitleEn(e.target.value)}
                                placeholder="Home"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="title-ru">Nomi (Русский) *</Label>
                            <Input
                                id="title-ru"
                                value={titleRu}
                                onChange={(e) => setTitleRu(e.target.value)}
                                placeholder="Главная"
                                required
                            />
                        </div>

                        {!parentId && (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="description-uz">Tavsif (O&apos;zbekcha)</Label>
                                    <Textarea
                                        id="description-uz"
                                        value={descriptionUz}
                                        onChange={(e) => setDescriptionUz(e.target.value)}
                                        placeholder="Qisqacha tavsif..."
                                        rows={3}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description-en">Tavsif (English)</Label>
                                    <Textarea
                                        id="description-en"
                                        value={descriptionEn}
                                        onChange={(e) => setDescriptionEn(e.target.value)}
                                        placeholder="Short description..."
                                        rows={3}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description-ru">Tavsif (Русский)</Label>
                                    <Textarea
                                        id="description-ru"
                                        value={descriptionRu}
                                        onChange={(e) => setDescriptionRu(e.target.value)}
                                        placeholder="Краткое описание..."
                                        rows={3}
                                    />
                                </div>
                            </>
                        )}

                        {/* Slug */}
                        <div className="grid gap-2">
                            <Label htmlFor="slug">Slug *</Label>
                            <Input
                                id="slug"
                                value={slug}
                                onChange={(e) => {
                                    setSlug(e.target.value);
                                    setIsSlugEdited(true);
                                }}
                                placeholder="bosh-sahifa"
                                required
                            />
                            <p className="text-xs text-gray-500">
                                Bu maydon URL hosil qilish uchun ishlatiladi (masalan: /uz/slug)
                            </p>
                        </div>

                        {/* URL */}
                        <div className="grid gap-2">
                            <Label htmlFor="url">URL (ixtiyoriy)</Label>
                            <Input
                                id="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://google.com yoki /maxsus-sahifa"
                            />
                            <p className="text-xs text-gray-500">
                                Agar URL kiritilsa, Slug ishlatilmaydi va domenga/tilga bog&apos;lanmaydi
                            </p>
                        </div>

                        {/* Collection select */}
                        {validCollections.length > 0 && (
                            <div>
                                <Label htmlFor="collectionId">Kolleksiya</Label>
                                <select
                                    id="collectionId"
                                    className="mt-1 w-full border rounded-md p-2"
                                    value={collectionId}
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
                                checked={isActive}
                                onCheckedChange={v => setIsActive(v)}
                            />
                            <Label htmlFor="is-active">
                                {isActive ? 'Faol' : 'Nofaol'}
                            </Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Bekor qilish
                        </Button>
                        <Button type="submit">Saqlash</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
