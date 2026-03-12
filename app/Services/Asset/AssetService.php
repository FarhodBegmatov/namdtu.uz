<?php

namespace App\Services\Asset;

use App\Models\Asset;
use App\Models\AssetMetadata;
use App\Models\Project;
use App\Repositories\Contracts\AssetRepositoryInterface;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Exception;

class AssetService
{
    protected $repository;

    public function __construct(AssetRepositoryInterface $repository)
    {
        $this->repository = $repository;
    }

    public function getAssets(Project $project, array $filters = [], array $pagination = [], array $sorting = [])
    {
        return $this->repository->getAssets($project, $filters, $pagination, $sorting);
    }

    public function findAsset(Project $project, string|int $identifier)
    {
        return $this->repository->findByIdentifier($project, $identifier);
    }

    /**
     * Handle file upload and asset creation
     */
    public function upload(Project $project, UploadedFile $file, ?int $folderId = null)
    {
        $originalFilename = $file->getClientOriginalName();
        $extension = $file->getClientOriginalExtension();
        $mimeType = $file->getMimeType();
        $size = $file->getSize();

        // Generate unique filename
        $filename = Str::slug(pathinfo($originalFilename, PATHINFO_FILENAME)) . '_' . Str::random(8) . '.' . $extension;

        // Determine disk
        $disk = $project->disk ?: config('filesystems.default', 'public');

        // Store file
        $path = "projects/{$project->uuid}/assets";
        $filePath = $file->storeAs($path, $filename, $disk);

        // Create API/DB record
        $asset = $this->repository->create([
            'project_id' => $project->id,
            'folder_id' => $folderId,
            'filename' => $filename,
            'original_filename' => $originalFilename,
            'mime_type' => $mimeType,
            'extension' => $extension,
            'size' => $size,
            'disk' => $disk,
            'path' => $filePath,
            'created_by' => auth()->id(),
            'updated_by' => auth()->id()
        ]);

        // Process Image thumbnail and metadata
        if ($this->isImage($extension)) {
            $this->processImage($project, $asset, $file);
        }

        return $asset->load('metadata');
    }

    /**
     * Update asset metadata
     */
    public function updateMetadata(Asset $asset, array $data)
    {
        $asset->metadata()->updateOrCreate(
            ['asset_id' => $asset->id],
            array_filter([
                'alt_text' => $data['alt_text'] ?? null,
                'title' => $data['title'] ?? null,
                'caption' => $data['caption'] ?? null,
                'description' => $data['description'] ?? null,
                'author' => $data['author'] ?? null,
                'copyright' => $data['copyright'] ?? null,
            ])
        );

        $this->repository->update($asset->id, ['updated_by' => auth()->id()]);

        return $asset->fresh(['metadata']);
    }

    public function findAssetByName(Project $project, string $filename)
    {
        return $this->repository->findByFilename($project, $filename);
    }

    /**
     * Delete asset and files
     * @param Asset $asset
     * @param bool $force
     */
    public function delete(Asset $asset, bool $force = false)
    {
        if ($force) {
            // Delete physical files
            if (Storage::disk($asset->disk)->exists($asset->path)) {
                Storage::disk($asset->disk)->delete($asset->path);
            }

            if ($this->isImage($asset->extension)) {
                $thumbnailPath = "projects/{$asset->project->uuid}/assets/thumbnails/{$asset->filename}";
                if (Storage::disk($asset->disk)->exists($thumbnailPath)) {
                    Storage::disk($asset->disk)->delete($thumbnailPath);
                }
            }

            return $asset->forceDelete();
        }

        return $this->repository->deleteById($asset->id);
    }

    /**
     * Helper to process image thumbnail and metadata
     */
    private function processImage(Project $project, Asset $asset, UploadedFile $file)
    {
        $disk = $asset->disk;
        $thumbnailPath = "projects/{$project->uuid}/assets/thumbnails";
        Storage::disk($disk)->makeDirectory($thumbnailPath);

        // Create thumbnail
        try {
            $manager = new ImageManager(new GdDriver());
            $image = $manager->read($file->getRealPath());
            $thumbnail = $image->scale(height: 600);

            Storage::disk($disk)->put(
                "{$thumbnailPath}/{$asset->filename}",
                $thumbnail->encode()->toString()
            );

            // Metadata
            $dimensions = getimagesize($file);
            AssetMetadata::create([
                'asset_id' => $asset->id,
                'width' => $dimensions[0] ?? null,
                'height' => $dimensions[1] ?? null,
                'alt_text' => pathinfo($asset->original_filename, PATHINFO_FILENAME)
            ]);

        } catch (Exception $e) {
            // Log error or ignore thumbnail failure
            // Log::error("Thumbnail generation failed: " . $e->getMessage());
        }
    }

    private function isImage($extension)
    {
        return in_array(strtolower($extension), ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp']);
    }

    // Static helper for file size validation
    public static function getFileSizeForValidation()
    {
        $phpUploadLimit = ini_get('upload_max_filesize');

        $parse = function ($size) {
            if (is_numeric($size))
                return (float) $size;
            $size = trim($size);
            $unit = strtoupper(substr($size, -1));
            if ($unit === 'B' && strlen($size) > 1) {
                $unit = strtoupper(substr($size, -2, 1));
            }
            $value = (float) $size;
            $units = ['B' => 0, 'K' => 1, 'M' => 2, 'G' => 3];

            if (!isset($units[$unit]))
                return 100 * 1024 * 1024; // Default to 100MB
            return $value * pow(1024, $units[$unit]);
        };

        $configSize = config('app.max_file_size', '100M');
        return min($parse($configSize), $parse($phpUploadLimit)) / 1024; // KB
    }
}
