<?php

namespace App\Models;

use Illuminate\Support\HigherOrderCollectionProxy;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property mixed $id
 * @property HigherOrderCollectionProxy|mixed $collections
 * @method static find(array|string $projectId)
 */
class Project extends Model
{
    use HasApiTokens, SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'default_locale',
        'locales',
        'disk',
        'public_api',
    ];

    protected $casts = [
        'public_api' => 'boolean',
        'locales' => 'array',
        'id' => 'integer',
    ];

    /**
     * Retrieve the model for a bound value.
     *
     * @param  mixed  $value
     * @param  string|null  $field
     * @return \Illuminate\Database\Eloquent\Model|null
     */
   public function resolveRouteBinding($value, $field = null)
    {
        $isUuid = is_string($value) && Str::isUuid($value);

        if ($field === 'uuid' || $isUuid) {
            return $this->where('uuid', $value)->first();
        }

        return parent::resolveRouteBinding($value, $field);
    }

    /**
     * Get all navigation items for the project.
     */
    public function navigationItems(): HasMany
    {
        return $this->hasMany(Navigation::class, 'project_id');
    }

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function ($project) {
            $project->uuid = (string) Str::uuid();
        });
    }

    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class);
    }

    public function assetFolders()
    {
        return $this->hasMany(AssetFolder::class);
    }

    public function collections(): HasMany
    {
        return $this->hasMany(Collection::class)->orderBy('order');
    }

    public function content(): HasMany
    {
        return $this->hasMany(ContentEntry::class);
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }

    public function webhooks(): HasMany
    {
        return $this->hasMany(Webhook::class);
    }

    public function menus(): HasMany
    {
        return $this->hasMany(Menu::class);
    }
}
