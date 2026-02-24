<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

/**
 * @method static where(string $string, $id)
 */
class Asset extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'project_id',
        'filename',
        'original_filename',
        'mime_type',
        'extension',
        'size',
        'disk',
        'path',
        'folder_id',
        'created_by',
        'updated_by'
    ];

    protected $appends = [
        'url',
        'thumbnail_url',
        'full_url',
        'formatted_size'
    ];

    protected $casts = [
        'id' => 'integer',
        'project_id' => 'integer',
        'folder_id' => 'integer',
        'created_by' => 'integer',
        'updated_by' => 'integer',
    ];

    protected static function boot(): void
    {
        parent::boot();
        static::creating(function ($asset) {
            $asset->uuid = Str::uuid();
        });
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function metadata()
    {
        return $this->hasOne(AssetMetadata::class);
    }

    public function folder(): BelongsTo
    {
        return $this->belongsTo(AssetFolder::class, 'folder_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function url(): string
    {
        $disk = Storage::disk($this->disk);
        if (method_exists($disk, 'url')) {
            return $disk->url($this->path);
        }

        // Fallback for disks that don't support url() directly
        // We can use a route that streams the file if it's the 'public' disk or similar
        return route('assets.stream', ['path' => $this->path]);
    }

    /**
     * @throws Exception
     */
    public function delete(): ?bool
    {
        // Delete the actual file
        if (Storage::disk($this->disk)->exists($this->path)) {
            $deleted = Storage::disk($this->disk)->delete($this->path);
        }

        // Delete thumbnail if it exists
        if ($this->isImage()) {
            $thumbnailPath = $this->getThumbnailPath();
            if (Storage::disk($this->disk)->exists($thumbnailPath)) {
                $thumbnailDeleted = Storage::disk($this->disk)->delete($thumbnailPath);
            }
        }

        // Delete metadata
        if ($this->metadata) {
            $this->metadata->delete();
        }

        return parent::delete();
    }

    public function isImage(): bool
    {
        return in_array($this->extension, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp']);
    }

    public function isVideo(): bool
    {
        return in_array($this->extension, ['mp4', 'webm', 'ogg', 'mov', 'avi', 'wmv', 'flv']);
    }

    public function isAudio(): bool
    {
        return in_array($this->extension, ['mp3', 'wav', 'ogg', 'aac', 'flac']);
    }

    public function isDocument(): bool
    {
        return in_array($this->extension, ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt']);
    }

    public function getFormattedSize(): string
    {
        $bytes = $this->size;

        if ($bytes >= 1073741824) {
            return number_format($bytes / 1073741824, 2) . ' GB';
        }

        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 2) . ' MB';
        }

        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 2) . ' KB';
        }

        return $bytes . ' bytes';
    }

    public function getFormattedSizeAttribute(): string
    {
        return $this->getFormattedSize();
    }

    public function getThumbnailPath(): string
    {
        $pathInfo = pathinfo($this->path);
        $directory = $pathInfo['dirname'];
        $filename = $pathInfo['basename'];

        return $directory . '/thumbnails/' . $filename;
    }

    public function getThumbnailUrl(): ?string
    {
        if (!$this->isImage()) {
            return null;
        }

        $thumbnailPath = $this->getThumbnailPath();
        $disk = Storage::disk($this->disk);

        if ($disk->exists($thumbnailPath)) {
            if (method_exists($disk, 'url')) {
                return $disk->url($thumbnailPath);
            }
            return route('assets.stream', ['path' => $thumbnailPath]);
        }

        return $this->url();
    }

    /**
     * Get the URL attribute
     */
    public function getUrlAttribute(): string
    {
        return $this->url();
    }

    /**
     * Get the thumbnail URL attribute
     */
    public function getThumbnailUrlAttribute(): ?string
    {
        return $this->getThumbnailUrl();
    }

    /**
     * Get the full URL attribute
     */
    public function getFullUrlAttribute(): string
    {
        return $this->url();
    }
}
