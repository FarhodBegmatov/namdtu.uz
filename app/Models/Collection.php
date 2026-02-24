<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @method static where(string $string, $id)
 * @property mixed $is_singleton
 * @property mixed $id
 */
class Collection extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'project_id',
        'name',
        'slug',
        'order',
        'uuid',
        'description',
        'is_singleton',
        'parent_id',
    ];

    protected $casts = [
        'order' => 'integer',
        'is_singleton' => 'boolean',
        'id' => 'integer',
        'project_id' => 'integer',
        'parent_id' => 'integer',
    ];

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($collection) {
            $collection->uuid = (string) Str::uuid();
        });
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function fields(): HasMany
    {
        return $this->hasMany(Field::class)->orderBy('order');
    }

    public function contentEntries()
    {
        return $this->hasMany(ContentEntry::class);
    }

    public function webhooks(): BelongsToMany
    {
        return $this->belongsToMany(Webhook::class, 'webhook_collections');
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Collection::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Collection::class, 'parent_id')->orderBy('order');
    }
}
