<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\Contracts\ContentRepositoryInterface;
use App\Repositories\Eloquent\EloquentContentRepository;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->bind(ContentRepositoryInterface::class, EloquentContentRepository::class);
        $this->app->bind(\App\Repositories\Contracts\AssetRepositoryInterface::class, \App\Repositories\Eloquent\EloquentAssetRepository::class);
        $this->app->bind(\App\Repositories\Contracts\CollectionRepositoryInterface::class, \App\Repositories\Eloquent\EloquentCollectionRepository::class);
        $this->app->bind(\App\Repositories\Contracts\ProjectRepositoryInterface::class, \App\Repositories\Eloquent\EloquentProjectRepository::class);
        $this->app->bind(\App\Repositories\Contracts\MenuRepositoryInterface::class, \App\Repositories\Eloquent\EloquentMenuRepository::class);
        $this->app->bind(\App\Repositories\Contracts\NavigationRepositoryInterface::class, \App\Repositories\Eloquent\EloquentNavigationRepository::class);
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
