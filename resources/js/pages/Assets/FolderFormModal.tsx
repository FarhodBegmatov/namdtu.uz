import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Project, AssetFolder } from '@/types';

interface FolderFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    project: Project;
    parentId?: number | null;
    folder?: AssetFolder | null;
    onSuccess: (folder: AssetFolder) => void;
}

export default function FolderFormModal({
    isOpen,
    onClose,
    project,
    parentId = null,
    folder = null,
    onSuccess
}: FolderFormModalProps) {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setName(folder ? folder.name : '');
        }
    }, [isOpen, folder]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setLoading(true);
        try {
            let response;
            if (folder) {
                // Update
                response = await axios.put(route('asset-folders.update', [project.id, folder.id]), {
                    name: name.trim()
                });
                toast.success('Folder renamed successfully');
            } else {
                // Create
                response = await axios.post(route('asset-folders.store', project.id), {
                    name: name.trim(),
                    parent_id: parentId
                });
                toast.success('Folder created successfully');
            }
            onSuccess(response.data.data);
            onClose();
        } catch (error) {
            console.error('Error saving folder:', error);
            toast.error(folder ? 'Failed to rename folder' : 'Failed to create folder');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{folder ? 'Rename Folder' : 'New Folder'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="folder-name">Folder Name</Label>
                        <Input
                            id="folder-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter folder name..."
                            autoFocus
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading || !name.trim()}>
                            {loading ? 'Saving...' : folder ? 'Rename' : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}