import React from 'react';
import { Collection } from '@/types';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { buildCollectionTree, CollectionNode, removeCollectionById } from './collectionUtils';

interface ParentSelectorProps {
    value?: string | number | null;
    onChange: (val: string) => void;
    collections: Collection[];
    currentCollectionId?: number;
}

export const ParentSelector = ({ value, onChange, collections, currentCollectionId }: ParentSelectorProps) => {
    // 1. Build the full tree
    const tree = React.useMemo(() => buildCollectionTree(collections), [collections]);

    // 2. Remove the current collection (and its subtree) from the tree to prevent cycles
    const validTree = React.useMemo(() => {
        if (!currentCollectionId) return tree;
        return removeCollectionById(tree, currentCollectionId);
    }, [tree, currentCollectionId]);

    // 3. Determine ancestry IDs based on the CURRENT 'value' (which is the parent_id)
    // We need to trace back from 'value' to root.
    // We can use the flat 'collections' list for easy lookup.
    const ancestors = React.useMemo(() => {
        const path: Collection[] = [];
        if (!value) return path;

        let currId: number | null = Number(value);
        while (currId) {
            const found = collections.find(c => c.id === currId);
            if (!found) break;
            path.unshift(found);
            currId = found.parent_id ?? null;
        }
        return path;
    }, [value, collections]);

    // 4. Render selects.
    // We always show the ROOT level.
    // Then for each ancestor, we show the NEXT level (children of that ancestor).
    
    // Levels:
    // [0] -> Options: Roots (validTree). Selected: ancestors[0]?.id
    // [1] -> Options: ancestors[0].children. Selected: ancestors[1]?.id
    // ...
    // [N] -> Options: ancestors[last].children. Selected: null

    const levels = React.useMemo(() => {
        const list = [];
        // Level 0
        list.push({
            options: validTree,
            selectedId: ancestors[0]?.id?.toString()
        });

        // Subsequent levels
        for (let i = 0; i < ancestors.length; i++) {
            const ancestorId = ancestors[i].id;
            
            // To do this efficiently without re-traversing everything:
            // validTree is a tree.
            // We can search inside validTree for 'ancestorId'.
            const findNode = (nodes: CollectionNode[], id: number): CollectionNode | null => {
                for (const node of nodes) {
                    if (node.id === id) return node;
                    if (node.children) {
                        const res = findNode(node.children, id);
                        if (res) return res;
                    }
                }
                return null;
            };

            const node = findNode(validTree, ancestorId);
            if (node && node.children && node.children.length > 0) {
                list.push({
                    options: node.children,
                    selectedId: ancestors[i + 1]?.id?.toString()
                });
            }
        }
        return list;
    }, [validTree, ancestors]);

    const handleChange = (levelIndex: number, newValue: string) => {
        // If newValue is empty (user selected "Select..."), 
        // then the new parent is the separate parent of the current level.
        // For level 0, parent is null.
        // For level 1, parent is ancestors[0].id.
        
        if (!newValue || newValue === "main") {
            if (levelIndex === 0) {
                onChange("");
            } else {
                onChange(ancestors[levelIndex - 1].id.toString());
            }
            return;
        }

        // If user selected a value, THAT is the new parent.
        onChange(newValue);
    }

    return (
        <div className="space-y-2">
            {levels.map((level, idx) => (
                <Select
                    key={idx}
                    value={level.selectedId || "placeholder"} // Use placeholder for unselected
                    onValueChange={(val) => handleChange(idx, val === "placeholder" ? "" : val)}
                >
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder={idx === 0 ? "Select Collection" : "Select Sub-collection"} />
                    </SelectTrigger>
                    <SelectContent>
                        {idx === 0 && <SelectItem value="main">Root (None)</SelectItem>}
                         {!level.selectedId && idx > 0 && <SelectItem value="placeholder">Select...</SelectItem>} 
                        {level.options.map((c) => (
                            <SelectItem key={c.id} value={c.id.toString()}>
                                {c.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ))}
        </div>
    );
};
