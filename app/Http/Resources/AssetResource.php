<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @property mixed $metadata
 * @property mixed $uuid
 * @property mixed $original_filename
 * @property mixed $mime_type
 * @property mixed $thumbnail_url
 * @property mixed $formatted_size
 * @property mixed $full_url
 */
class AssetResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'uuid'          => $this->uuid,
            'filename'      => $this->original_filename,
            'mime_type'     => $this->mime_type,
            'size'          => $this->formatted_size,
            'url'           => $this->full_url,
            'thumbnail_url' => $this->thumbnail_url,
            'metadata'      => $this->whenLoaded('metadata', fn () => $this->metadata),
        ];
    }
}
