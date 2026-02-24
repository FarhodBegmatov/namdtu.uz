import { Edit, MoreVertical, Trash } from "lucide-react";
import { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { AssetFolder } from "@/types";

interface FolderActionMenuProps {
    folder: AssetFolder;
    onEdit: (folder: AssetFolder) => void;
    onDelete: (folder: AssetFolder) => void;
    canUpdate?: boolean;
    canDelete?: boolean;
}

export default function FolderActionMenu({ 
    folder, 
    onEdit, 
    onDelete, 
    canUpdate = false, 
    canDelete = false 
}: FolderActionMenuProps) {
    return (
        <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-8 w-8 bg-white/50 backdrop-blur-sm border-gray-200">
                        <MoreVertical className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {canUpdate && (
                        <DropdownMenuItem onClick={() => onEdit(folder)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Rename
                        </DropdownMenuItem>
                    )}
                    {canDelete && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => onDelete(folder)}
                            >
                                <Trash className="h-4 w-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}