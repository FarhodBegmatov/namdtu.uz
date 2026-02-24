<?php

use App\Http\Controllers\Api\NavigationApiController;
use App\Http\Controllers\CollectionTemplateController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\AssetFolderController;
use App\Http\Controllers\Api\CollectionController;

// Apply project middleware to all API routes
Route::middleware(['project'])->group(function () {
    // Project root
    Route::get('/', [ProjectController::class, 'show']);

    // Files
    Route::prefix('files')->group(function () {
        Route::get('/', [AssetController::class, 'index']);
        Route::get('/name/{filename}', [AssetController::class, 'showByName']);
        Route::get('/{identifier}', [AssetController::class, 'show']);
        Route::post('/', [AssetController::class, 'store']);
        Route::delete('/{identifier}', [AssetController::class, 'destroy']);
    });

    // Collections
    Route::prefix('collections')->group(function () {
        Route::get('/collection-templates', [CollectionTemplateController::class, 'index']);
        Route::get('/', [CollectionController::class, 'index']);
        Route::get('/{collection}', [CollectionController::class, 'show']);
    });

    // Project-specific navigation routes
    Route::prefix('projects/{project}')->group(function () {
        // Navigation
        Route::prefix('navigation')->group(function () {
            // Get navigation tree
            Route::get('/{menuKey}/tree', [NavigationApiController::class, 'getNavigationsByMenu'])
                ->name('api.navigation.tree');

            // Navigation items
            Route::prefix('items')->group(function () {
                Route::get('/{menuKey}/items/', [NavigationApiController::class, 'getNavigationsByMenu']);
                Route::post('/', [NavigationApiController::class, 'storeItem']);
                Route::put('/{item}', [NavigationApiController::class, 'updateItem']);
                Route::delete('/{item}', [NavigationApiController::class, 'destroy']);
            });

            // Reorder
            Route::post('/{menuKey}/reorder', [NavigationApiController::class, 'reorder']);

            // Menus
            Route::prefix('menus')->group(function () {
                Route::get('/', [NavigationApiController::class, 'getMenus']);
                Route::post('/', [NavigationApiController::class, 'createMenu']);
                Route::put('/{menu}', [NavigationApiController::class, 'updateMenu']);
                Route::delete('/{menu}', [NavigationApiController::class, 'destroyMenu']);
            });
        });

        // Content
        Route::prefix('content')->group(function () {
            Route::post('/{collection}', [ContentController::class, 'store']);
            Route::get('/{collection}', [ContentController::class, 'index']);
            Route::get('/{collection}/{uuid}', [ContentController::class, 'show']);
            Route::match(['put', 'patch'], '/{collection}/{uuid}', [ContentController::class, 'update']);
            Route::delete('/{collection}/{uuid}', [ContentController::class, 'destroy']);
        });

        // Asset Folders
        Route::prefix('asset-folders')->group(function () {
            Route::get('/', [AssetFolderController::class, 'index']);
            Route::post('/', [AssetFolderController::class, 'store']);
            Route::put('/{folder}', [AssetFolderController::class, 'update']);
            Route::delete('/{folder}', [AssetFolderController::class, 'destroy']);
        });
    });
});