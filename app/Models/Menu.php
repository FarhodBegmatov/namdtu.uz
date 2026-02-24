<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @method static where(string $string, string $menuKey)
 * @method static create(array $array)
 * @property mixed $id
 */
class Menu extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'project_id',
        'name',
        'key',
        'is_active',
    ];

    protected $casts = [
        'name' => 'array',
        'is_active' => 'boolean',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function navigationItems(): HasMany
    {
        return $this->hasMany(Navigation::class);
    }
}
