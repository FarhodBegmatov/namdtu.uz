<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Kalnoy\Nestedset\NodeTrait;

/**
 * @method static where(string $string, mixed $id)
 */
class Navigation extends Model
{
    use SoftDeletes, NodeTrait;

    protected $table = 'navigation_items';

    protected $fillable = [
        'project_id',
        'menu_id',
        'title',
        'description',
        'url_uz',
        'url_ru',
        'url_en',
        'is_active',
        'order',
        'parent_id',
    ];

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'is_active' => 'boolean',
        'order' => 'integer',
    ];

    /**
     * Get the project that owns the navigation item.
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function menu(): BelongsTo
    {
        return $this->belongsTo(Menu::class);
    }

    /**
     * Get the parent navigation item.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Navigation::class, 'parent_id');
    }

    /**
     * Get the child navigation items.
     */
    public function children(): HasMany
    {
        return $this->hasMany(Navigation::class, 'parent_id')->orderBy('_lft');
    }

    /**
     * Scope a query to only include root items (no parent).
     */
    public function scopeRootItems($query)
    {
        return $query->whereIsRoot();
    }

    /**
     * Scope a query to only include active items.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
