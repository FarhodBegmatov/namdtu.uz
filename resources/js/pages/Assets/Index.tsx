import { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import axios from 'axios';

import { Project, BreadcrumbItem, Asset, AssetFolder, UserCan } from '@/types';

import AppLayout from '@/layouts/app-layout';
import AssetGrid from '@/pages/Assets/AssetGrid';
import AssetUploader from '@/pages/Assets/AssetUploader';
import AssetTable from '@/pages/Assets/AssetTable';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Trash, Filter, Calendar, LayoutGrid, List, ArrowUpDown, X, ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { SearchBar } from '@/components/ui/search-bar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

import ProjectSidebar from '../Projects/ProjectSidebar';
import AssetDetailsModal from './AssetDetailsModal';
import FolderFormModal from './FolderFormModal';
import FolderActionMenu from './FolderActionMenu';

interface Props {
	project: Project;
	assets: {
		data: Asset[];
		current_page: number;
		last_page: number;
		total: number;
		per_page: number;
		from: number;
		to: number;
	};
	filters: {
		search?: string;
		type?: string;
		date_filter?: string;
		date_from?: string;
		date_to?: string;
		sort?: string;
		per_page?: string;
        folder_id?: string;
	};
	folders: AssetFolder[];
    breadcrumbs: { id: number | null, name: string }[];
}

const DEFAULT_SORT = 'newest';

export default function Index({ project, assets, filters, folders: initialFolders, breadcrumbs: initialBreadcrumbs }: Props) {
	const [showUploader, setShowUploader] = useState(false);
	const [selectedAssets, setSelectedAssets] = useState<number[]>([]);
	const [search, setSearch] = useState('');
	const [assetType, setAssetType] = useState('all');
	const [dateFilter, setDateFilter] = useState('');
	const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
	const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
	const [viewMode, setViewMode] = useState('grid');
	const [sortOption, setSortOption] = useState(DEFAULT_SORT);
	const [selectedAssetForModal, setSelectedAssetForModal] = useState<Asset | null>(null);
	const [showDetailsModal, setShowDetailsModal] = useState(false);
	const [assetsState, setAssets] = useState(assets);
	const [folders, setFolders] = useState<AssetFolder[]>(initialFolders || []);
	const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
    const [breadcrumbs, setBreadcrumbs] = useState<{ id: number | null, name: string }[]>(initialBreadcrumbs || [{ id: null, name: 'Root' }]);
    
    const [showFolderModal, setShowFolderModal] = useState(false);
    const [editingFolder, setEditingFolder] = useState<AssetFolder | null>(null);
    const [folderToDelete, setFolderToDelete] = useState<AssetFolder | null>(null);
    const [showDeleteFolderDialog, setShowDeleteFolderDialog] = useState(false);
	const page = usePage<{ can?: Record<string, boolean> }>();
	const can = page.props.userCan as UserCan;

	// Fetch folders
	useEffect(() => {
		const fetchFolders = async () => {
			try {
				const parentParam = currentFolderId ? `?parent_id=${currentFolderId}` : '';
				const searchParam = search ? `&search=${search}` : '';
				const response = await axios.get(`/projects/${project.id}/asset-folders` + parentParam + searchParam);
				setFolders(response.data.data);
			} catch (error) {
				console.error('Failed to fetch folders', error);
			}
		};
		fetchFolders();
	}, [project.id, currentFolderId, search]);

	// Set all state values after component is mounted
	useEffect(() => {
		if (filters) {
			// Set values only if they exist in filters
			if (typeof filters.search === 'string') setSearch(filters.search);
			if (typeof filters.type === 'string') setAssetType(filters.type);
			if (typeof filters.date_filter === 'string') setDateFilter(filters.date_filter);
			if (typeof filters.sort === 'string') setSortOption(filters.sort);
		}

		// Load view mode from localStorage
		try {
			const savedViewMode = localStorage.getItem('assetViewMode');
			if (savedViewMode === 'grid' || savedViewMode === 'list') {
				setViewMode(savedViewMode);
			}
		} catch (e) {
				console.error('Error loading view mode from localStorage:', e);
			}

		setAssets(assets);
		setFolders(initialFolders || []);
        setBreadcrumbs(initialBreadcrumbs || [{ id: null, name: 'Root' }]);
        
        // Handle folder_id from URL if present
        const urlParams = new URLSearchParams(window.location.search);
        const folderIdStr = urlParams.get('folder_id');
        if (folderIdStr) {
            const fId = folderIdStr === 'root' ? null : parseInt(folderIdStr);
            setCurrentFolderId(fId);
        }
	}, [filters, assets, initialBreadcrumbs]);

	// Save view mode to localStorage when it changes
	const handleViewModeChange = (value: string) => {
		setViewMode(value);
		localStorage.setItem('assetViewMode', value);
	};

	const applyFilters = (updates: {
		search?: string;
		type?: string;
		dateFilter?: string;
		sort?: string;
		perPage?: string;
	}) => {
		if (updates.search !== undefined) setSearch(updates.search);
		if (updates.type !== undefined) setAssetType(updates.type);
		if (updates.dateFilter !== undefined) setDateFilter(updates.dateFilter);
		if (updates.sort !== undefined) setSortOption(updates.sort);

		// Prepare query parameters
		const queryParams = {
			search: updates.search ?? search,
			type: (updates.type ?? assetType) === 'all' ? '' : (updates.type ?? assetType),
			date_filter: updates.dateFilter ?? dateFilter,
			sort: updates.sort ?? sortOption,
			per_page: updates.perPage ?? filters.per_page,
		};

		// Clear selected assets when filters change
		setSelectedAssets([]);

		// Apply filters
		router.get(route('assets.index', project.id), queryParams, {
			preserveState: true,
			replace: true,
		});
	};

	const handleSearchChange = (value: string) => {
		setSearch(value);
		// Submit search after a short delay
		const timeoutId = setTimeout(() => {
			applyFilters({ search: value });
		}, 500);
		return () => clearTimeout(timeoutId);
	};

	const handleTypeChange = (value: string) => {
		applyFilters({ type: value });
	};

	const handleDateFilterChange = (value: string) => {
		applyFilters({ dateFilter: value });
	};

	const handleSortChange = (value: string) => {
		applyFilters({ sort: value });
	};

	const handlePageChange = (page: number) => {
		// Clear selected assets when changing pages
		setSelectedAssets([]);

		router.get(route('assets.index', project.id), {
			page,
			search,
			type: assetType === 'all' ? '' : assetType,
		}, {
			preserveState: true,
		});
	};

	const handleAssetSelect = (assetId: number) => {
		if (!assetId) return;

		if (selectedAssets.includes(assetId)) {
			setSelectedAssets(selectedAssets.filter(id => id !== assetId));
		} else {
			setSelectedAssets([...selectedAssets, assetId]);
		}
	};

	const handleSelectAll = () => {
		if (!assets?.data) return;

		if (selectedAssets.length === assets.data.length) {
			setSelectedAssets([]);
		} else {
			setSelectedAssets(assets.data.map(asset => asset.id));
		}
	};

	const handleBulkDelete = () => {
		if (selectedAssets.length === 0) return;

		router.post(route('assets.bulk-destroy', project.id), {
			asset_ids: selectedAssets,
		}, {
			onSuccess: () => {
				setSelectedAssets([]);
				setShowBulkDeleteDialog(false);
				const count = selectedAssets.length;
				toast.success(`${count} ${count === 1 ? 'asset' : 'assets'} deleted successfully`);
				applyFilters({
					search: search,
					type: assetType,
					dateFilter: dateFilter,
				});
			},
			onError: () => {
				toast.error('Failed to delete assets');
			},
			preserveState: true,
			replace: true,
		});
	};

	const handleDeleteAsset = (asset: Asset) => {
		setAssetToDelete(asset);
	};

	const confirmDeleteAsset = () => {
		if (!assetToDelete) return;

		router.delete(route('assets.destroy', [project.id, assetToDelete.id]), {
			onSuccess: () => {
				toast.success(`Asset "${assetToDelete.original_filename}" deleted successfully`);
				setAssetToDelete(null);
				applyFilters({
					search: search,
					type: assetType,
					dateFilter: dateFilter,
				});
			},
			onError: () => {
				toast.error('Failed to delete asset');
				setAssetToDelete(null);
			},
			preserveState: true,
			replace: true,
		});
	};

    const handleFolderClick = (folderId: number) => {
        const folder = folders.find(f => f.id === folderId);
        if (folder) {
            setBreadcrumbs(prev => [...prev, { id: folder.id, name: folder.name }]);
            setCurrentFolderId(folder.id);
            
            router.get(route('assets.index', project.id), { 
                folder_id: folder.id,
                search,
                type: assetType === 'all' ? '' : assetType,
                sort: sortOption
            }, {
                preserveState: true,
            });
        }
    };

    const handleBreadcrumbClick = (folderId: number | null, index: number) => {
        setCurrentFolderId(folderId);
        setBreadcrumbs(prev => prev.slice(0, index + 1));
        
        router.get(route('assets.index', project.id), { 
            folder_id: folderId || 'root',
            search,
            type: assetType === 'all' ? '' : assetType,
            sort: sortOption
        }, {
            preserveState: true,
        });
    };
    
    const handleCreateFolder = () => {
        setEditingFolder(null);
        setShowFolderModal(true);
    };

    const handleEditFolder = (folder: AssetFolder) => {
        setEditingFolder(folder);
        setShowFolderModal(true);
    };

    const handleDeleteFolder = (folder: AssetFolder) => {
        setFolderToDelete(folder);
        setShowDeleteFolderDialog(true);
    };

    const confirmDeleteFolder = async () => {
        if (!folderToDelete) return;

        try {
            await axios.delete(route('asset-folders.destroy', [project.id, folderToDelete.id]));
            toast.success(`Folder "${folderToDelete.name}" deleted successfully`);
            setFolders(prev => prev.filter(f => f.id !== folderToDelete.id));
            setShowDeleteFolderDialog(false);
            setFolderToDelete(null);
        } catch (error) {
            console.error('Error deleting folder:', error);
            toast.error('Failed to delete folder');
        }
    };

    const handleFolderSuccess = (folder: AssetFolder) => {
        if (editingFolder) {
            // Update
            setFolders(prev => prev.map(f => f.id === folder.id ? folder : f));
        } else {
            // Create
            const refreshFolders = async () => {
                const parentParam = currentFolderId ? `?parent_id=${currentFolderId}` : '';
                const searchParam = search ? `&search=${search}` : '';
                const response = await axios.get(`/projects/${project.id}/asset-folders` + parentParam + searchParam);
                setFolders(response.data.data);
            };
            refreshFolders();
        }
    };

	const breadcrumbsList: BreadcrumbItem[] = [
		{
			title: project.name,
			href: route('projects.show', project.id),
		},
		{
			title: 'Asset Library',
			href: route('assets.index', project.id),
		}
	];

	// Display formatted date filter for the button
	const getDateFilterDisplay = () => {
		if (dateFilter === 'today') return 'Today';
		if (dateFilter === 'week') return 'Last 7 days';
		if (dateFilter === 'month') return 'Last 30 days';
		if (dateFilter === 'quarter') return 'Last 90 days';
		return 'Date Filter';
	};

	const handleViewAssetDetails = (asset: Asset) => {
		setSelectedAssetForModal(asset);
		setShowDetailsModal(true);
	};

	const handleClearSelection = () => {
		setSelectedAssets([]);
	};

	return (
		<AppLayout breadcrumbs={breadcrumbsList}>
			<Head title="Asset Library" />

			<div className="flex space-x-6">
				<ProjectSidebar project={project} />

				<Separator className="my-6 md:hidden" />

				<div className="flex-1 w-full">
					<section className="space-y-6">
						<div>
							<Tabs defaultValue="grid" value={viewMode} onValueChange={handleViewModeChange}>
								<div className="flex justify-between items-center space-x-4 mb-2">
									<h3 className="text-lg font-semibold">Asset Library</h3>
									{can.upload_asset && (
                                        <div className="flex gap-2">
                                            <Button variant="outline" onClick={handleCreateFolder}>
                                                <Plus className="h-4 w-4 mr-2" />
                                                New Folder
                                            </Button>
                                            <Button onClick={() => setShowUploader(true)}>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Upload Asset
                                            </Button>
                                        </div>
									)}
								</div>

                                {/* Breadcrumbs */}
                                <div className="flex items-center space-x-2 mb-4 text-sm text-muted-foreground">
                                    {breadcrumbs.map((crumb, index) => (
                                        <div key={crumb.id || 'root'} className="flex items-center">
                                            {index > 0 && <ChevronRight className="h-4 w-4 mx-1" />}
                                            <button
                                                onClick={() => handleBreadcrumbClick(crumb.id, index)}
                                                className={cn(
                                                    "hover:text-primary transition-colors flex items-center gap-1",
                                                    index === breadcrumbs.length - 1 ? "font-semibold text-foreground" : ""
                                                )}
                                            >
                                                {index === 0 && <Home className="h-3.5 w-3.5" />}
                                                {crumb.name}
                                            </button>
                                        </div>
                                    ))}
                                </div>

								<div className="flex items-center gap-4 mb-2">
									{can.delete_asset && (
										<div className="flex items-center space-x-2 border p-2 rounded-md">
											<Checkbox
												checked={selectedAssets.length > 0 && selectedAssets.length === assets.data.length}
												onCheckedChange={handleSelectAll}
												id="select-all"
												className="h-5 w-5"
											/>
										</div>
									)}
									<div className="relative flex-1">
										<SearchBar
											value={search}
											onChange={handleSearchChange}
											placeholder="Search assets..."
											className="w-full"
										/>
									</div>

									<Select value={assetType} onValueChange={handleTypeChange}>
										<SelectTrigger className="w-[180px]">
											<div className="flex items-center gap-2">
												<Filter className="h-4 w-4" />
												<SelectValue placeholder="Filter by type" />
											</div>
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">All types</SelectItem>
											<SelectItem value="image">Images</SelectItem>
											<SelectItem value="video">Videos</SelectItem>
											<SelectItem value="audio">Audio</SelectItem>
											<SelectItem value="document">Documents</SelectItem>
										</SelectContent>
									</Select>

									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button variant="outline" className="flex items-center gap-2">
												<Calendar className="h-4 w-4" />
												{getDateFilterDisplay()}
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent className="w-40">
											<DropdownMenuLabel>Filter by date</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuRadioGroup value={dateFilter} onValueChange={handleDateFilterChange}>
												<DropdownMenuRadioItem value="">All time</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="today">Today</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="week">Last 7 days</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="month">Last 30 days</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="quarter">Last 90 days</DropdownMenuRadioItem>
											</DropdownMenuRadioGroup>
										</DropdownMenuContent>
									</DropdownMenu>

									<DropdownMenu>
										<DropdownMenuTrigger asChild>
											<Button variant="outline" className="flex items-center gap-2">
												<ArrowUpDown className="h-4 w-4" />
												{sortOption === 'newest' && 'Newest first'}
												{sortOption === 'oldest' && 'Oldest first'}
												{sortOption === 'name_asc' && 'Name A-Z'}
												{sortOption === 'name_desc' && 'Name Z-A'}
												{sortOption === 'size_asc' && 'Size (smallest)'}
												{sortOption === 'size_desc' && 'Size (largest)'}
												{!sortOption && 'Sort by'}
											</Button>
										</DropdownMenuTrigger>
										<DropdownMenuContent className="w-40">
											<DropdownMenuLabel>Sort by</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuRadioGroup value={sortOption} onValueChange={handleSortChange}>
												<DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="name_asc">Name A-Z</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="name_desc">Name Z-A</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="size_asc">Size (smallest)</DropdownMenuRadioItem>
												<DropdownMenuRadioItem value="size_desc">Size (largest)</DropdownMenuRadioItem>
											</DropdownMenuRadioGroup>
										</DropdownMenuContent>
									</DropdownMenu>

									<div className="flex items-center space-x-4">
										<TabsList>
											<TabsTrigger value="grid" aria-label="Grid View">
												<LayoutGrid className="h-4 w-4" />
											</TabsTrigger>
											<TabsTrigger value="list" aria-label="List View">
												<List className="h-4 w-4" />
											</TabsTrigger>
										</TabsList>

									</div>

									{selectedAssets.length > 0 && (
										<div className="flex items-center space-x-2">
											<span className="text-sm">
												{selectedAssets.length} selected
											</span>
											{selectedAssets.length > 0 && (
												<TooltipProvider>
													<Tooltip>
														<TooltipTrigger asChild>
															<Button
																variant="outline"
																size="icon"
																onClick={handleClearSelection}
															>
																<X className="h-4 w-4" />
															</Button>
														</TooltipTrigger>
														<TooltipContent>Clear selection</TooltipContent>
													</Tooltip>
												</TooltipProvider>
											)}
											{can.delete_asset && (
												<Button
													variant="destructive"
													size="sm"
													onClick={() => setShowBulkDeleteDialog(true)}
												>
													<Trash className="h-4 w-4 mr-1" />
													Delete
												</Button>
											)}
										</div>
									)}
								</div>

								<TabsContent value="grid">
									{assetsState.data.length > 0 || folders.length > 0 ? (
										<AssetGrid
											assets={assetsState.data}
											folders={folders}
											selectedAssets={selectedAssets}
											onAssetSelect={handleAssetSelect}
											project={project}
											onDelete={handleDeleteAsset}
											onFolderClick={handleFolderClick}
                                            onEditFolder={handleEditFolder}
                                            onDeleteFolder={handleDeleteFolder}
										/>
									) : (
										<div className="text-center py-12 text-muted-foreground">
											No assets found
										</div>
									)}
								</TabsContent>

								<TabsContent value="list">
									{assetsState.data.length > 0 || folders.length > 0 ? (
										<AssetTable
											assets={assetsState.data}
											folders={folders}
											selectedAssets={selectedAssets}
											onAssetSelect={handleAssetSelect}
											onViewDetails={handleViewAssetDetails}
											onDelete={handleDeleteAsset}
											onFolderClick={handleFolderClick}
                                            onEditFolder={handleEditFolder}
                                            onDeleteFolder={handleDeleteFolder}
										/>
									) : (
										<div className="text-center py-12 text-muted-foreground">
											No assets found
										</div>
									)}
								</TabsContent>
							</Tabs>

							{/* Pagination section */}
							<div className="flex justify-between mt-4">
								<div className="pb-1 w-1/2">
									{assetsState && assetsState.last_page > 1 && (
										<Pagination className="justify-start">
											<PaginationContent>
												<PaginationItem>
													<PaginationPrevious
														href="#"
														onClick={(e) => {
															e.preventDefault();
															handlePageChange(assetsState.current_page - 1);
														}}
														aria-disabled={assetsState.current_page === 1}
														className={assetsState.current_page === 1 ? "pointer-events-none opacity-50" : ""}
													/>
												</PaginationItem>

												{/* First page */}
												<PaginationItem>
													<PaginationLink
														href="#"
														onClick={(e) => {
															e.preventDefault();
															handlePageChange(1);
														}}
														isActive={assetsState.current_page === 1}
													>
														1
													</PaginationLink>
												</PaginationItem>

												{/* If there are many pages, show ellipsis after first page */}
												{assetsState.current_page > 3 && (
													<PaginationItem>
														<PaginationEllipsis />
													</PaginationItem>
												)}

												{/* Page before current if not first page or adjacent to first */}
												{assetsState.current_page > 2 && (
													<PaginationItem>
														<PaginationLink
															href="#"
															onClick={(e) => {
																e.preventDefault();
																handlePageChange(assetsState.current_page - 1);
															}}
														>
															{assetsState.current_page - 1}
														</PaginationLink>
													</PaginationItem>
												)}

												{/* Current page if not first or last */}
												{assetsState.current_page !== 1 && assetsState.current_page !== assetsState.last_page && (
													<PaginationItem>
														<PaginationLink
															href="#"
															onClick={(e) => {
																e.preventDefault();
																handlePageChange(assetsState.current_page);
															}}
															isActive
														>
															{assetsState.current_page}
														</PaginationLink>
													</PaginationItem>
												)}

												{/* Page after current if not last page or adjacent to last */}
												{assetsState.current_page < assetsState.last_page - 1 && (
													<PaginationItem>
														<PaginationLink
															href="#"
															onClick={(e) => {
																e.preventDefault();
																handlePageChange(assetsState.current_page + 1);
															}}
														>
															{assetsState.current_page + 1}
														</PaginationLink>
													</PaginationItem>
												)}

												{/* If there are many pages, show ellipsis before last page */}
												{assetsState.current_page < assetsState.last_page - 2 && (
													<PaginationItem>
														<PaginationEllipsis />
													</PaginationItem>
												)}

												{/* Last page if not the same as first page */}
												{assetsState.last_page > 1 && (
													<PaginationItem>
														<PaginationLink
															href="#"
															onClick={(e) => {
																e.preventDefault();
																handlePageChange(assetsState.last_page);
															}}
															isActive={assetsState.current_page === assetsState.last_page}
														>
															{assetsState.last_page}
														</PaginationLink>
													</PaginationItem>
												)}

												<PaginationItem>
													<PaginationNext
														href="#"
														onClick={(e) => {
															e.preventDefault();
															handlePageChange(assetsState.current_page + 1);
														}}
														aria-disabled={assetsState.current_page === assetsState.last_page}
														className={assetsState.current_page === assetsState.last_page ? "pointer-events-none opacity-50" : ""}
													/>
												</PaginationItem>
											</PaginationContent>
										</Pagination>
									)}
								</div>
								{assetsState.total > 0 && (
									<div className="flex justify-end items-center mb-4 px-2 w-1/2">
										<div className="text-sm text-muted-foreground mr-4">
											Showing <span className="font-semibold">{assetsState.from}</span> to{' '}
											<span className="font-semibold">{assetsState.to}</span> of{' '}
											<span className="font-semibold">{assetsState.total}</span> assets
										</div>

										<div className="flex items-center">
											<span className="text-sm text-muted-foreground mr-2">Per page:</span>
											<Select
												value={(filters.per_page || "10").toString()}
												onValueChange={(value) => {
													// Clear selected assets when changing page size
													setSelectedAssets([]);

													router.get(route('assets.index', project.id), {
														search,
														type: assetType === 'all' ? '' : assetType,
														date_filter: dateFilter,
														sort: sortOption,
														per_page: value,
													}, {
														preserveState: true,
														replace: true,
													});
												}}
											>
												<SelectTrigger className="w-[80px] h-8">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="10">10</SelectItem>
													<SelectItem value="25">25</SelectItem>
													<SelectItem value="50">50</SelectItem>
													<SelectItem value="100">100</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>
								)}
							</div>

						</div>
					</section>
				</div>
			</div>

			<AssetUploader
				isOpen={showUploader}
				onClose={() => setShowUploader(false)}
				projectId={project.id}
				onUploadComplete={() => {
					applyFilters({
						search: search,
						type: assetType,
						dateFilter: dateFilter,
					});
				}}
				initialFolderId={currentFolderId}
			/>

			<AlertDialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Selected Assets</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete {selectedAssets.length} {selectedAssets.length === 1 ? 'asset' : 'assets'}?
							This action cannot be undone and the files will be permanently removed.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90 text-white">
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog open={!!assetToDelete} onOpenChange={(open) => !open && setAssetToDelete(null)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Asset</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete "{assetToDelete?.original_filename}"?
							This action cannot be undone and the file will be permanently removed.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={confirmDeleteAsset} className="bg-destructive hover:bg-destructive/90 text-white">
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

            <AlertDialog open={showDeleteFolderDialog} onOpenChange={setShowDeleteFolderDialog}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Folder</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete "{folderToDelete?.name}"?
							This will also delete all sub-folders and assets within this folder.
							This action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction onClick={confirmDeleteFolder} className="bg-destructive hover:bg-destructive/90 text-white">
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

            <FolderFormModal
                isOpen={showFolderModal}
                onClose={() => setShowFolderModal(false)}
                project={project}
                parentId={currentFolderId}
                folder={editingFolder}
                onSuccess={handleFolderSuccess}
            />

			{selectedAssetForModal && (
				<AssetDetailsModal
					isOpen={showDetailsModal}
					onClose={() => setShowDetailsModal(false)}
					project={project}
					asset={selectedAssetForModal}
				/>
			)}
		</AppLayout>
	);
}