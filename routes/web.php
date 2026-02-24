<?php

use App\Http\Controllers\CollectionTemplateController;
use App\Http\Controllers\NavigationController;
use App\Http\Controllers\ProjectSettingsController;
use App\Http\Controllers\ProjectTemplateController;
use App\Http\Controllers\WebhookController;
use App\Models\Project;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AssetController;
use App\Http\Controllers\FieldController;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\CollectionController;
use App\Http\Controllers\UserManagement\RoleController;
use App\Http\Controllers\UserManagement\UserController;
use App\Http\Controllers\UserManagement\PermissionController;

// Public uploads (auth talab qilinmaydi)
Route::get('/uploads/{path}', [AssetController::class, 'stream'])->where('path', '.*');

Route::middleware(['auth', 'verified'])->group(function () {

    // Dashboard
    Route::get('/', [App\Http\Controllers\DashboardController::class, 'index'])->name('dashboard');

    // User Management
    Route::prefix('user-management')->group(function () {
        // Users
        Route::get('/users', [UserController::class, 'index'])->name('users.index')->middleware('permission:access_users');
        Route::get('/api/users', [UserController::class, 'apiIndex'])->name('users.api.index')->middleware('permission:access_users');
        Route::post('/api/users', [UserController::class, 'apiStore'])->name('users.api.store')->middleware('permission:create_users');
        Route::put('/api/users/{user}', [UserController::class, 'apiUpdate'])->name('users.api.update')->middleware('permission:update_users');
        Route::delete('/api/users/{user}', [UserController::class, 'apiDestroy'])->name('users.api.destroy')->middleware('permission:delete_users');
        Route::post('/api/users/bulk-delete', [UserController::class, 'apiBulkDelete'])->name('users.api.bulk-delete')->middleware('permission:delete_users');

        // Roles
        Route::get('/roles', [RoleController::class, 'index'])->name('roles.index')->middleware('permission:access_roles');
        Route::get('/api/roles', [RoleController::class, 'apiIndex'])->name('roles.api.index')->middleware('permission:access_roles');
        Route::post('/api/roles', [RoleController::class, 'apiStore'])->name('roles.api.store')->middleware('permission:create_roles');
        Route::put('/api/roles/{role}', [RoleController::class, 'apiUpdate'])->name('roles.api.update')->middleware('permission:update_roles');
        Route::delete('/api/roles/{role}', [RoleController::class, 'apiDestroy'])->name('roles.api.destroy')->middleware('permission:delete_roles');
        Route::post('/api/roles/bulk-delete', [RoleController::class, 'apiBulkDelete'])->name('roles.api.bulk-delete')->middleware('permission:delete_roles');

        // Permissions
        Route::get('/permissions', [PermissionController::class, 'index'])->name('permissions.index')->middleware('permission:access_permissions');
        Route::get('/api/permissions', [PermissionController::class, 'apiIndex'])->name('permissions.api.index')->middleware('permission:access_permissions');
        Route::post('/api/permissions', [PermissionController::class, 'apiStore'])->name('permissions.api.store')->middleware('permission:create_permissions');
        Route::put('/api/permissions/{permission}', [PermissionController::class, 'apiUpdate'])->name('permissions.api.update')->middleware('permission:update_permissions');
        Route::delete('/api/permissions/{permission}', [PermissionController::class, 'apiDestroy'])->name('permissions.api.destroy')->middleware('permission:delete_permissions');
        Route::post('/api/permissions/bulk-delete', [PermissionController::class, 'apiBulkDelete'])->name('permissions.api.bulk-delete')->middleware('permission:delete_permissions');
    });

    // Projects
    Route::prefix('projects')->group(function () {
        Route::post('/', [ProjectController::class, 'store'])
            ->name('projects.store')
            ->middleware('permission:create_project');

        Route::prefix('{project}')->group(function () {

            // Project main page
            Route::get('/', [ProjectController::class, 'show'])->name('projects.show');

            // Navigation routes
            Route::prefix('navigation')->name('navigation.')->group(function () {
                // Pages (Inertia) - use Web Controller
                Route::get('/', [NavigationController::class, 'index'])->name('index');
                Route::get('/{menu}', [NavigationController::class, 'show'])->name('show');

                // Data (JSON) - use API Controller to separate View from Data logic
                // Even though these are in web.php, they return JSON for UI interactivity.
                // Using Api controller keeps Logic DRY and separate.
                Route::get('/menus', [App\Http\Controllers\Api\NavigationApiController::class, 'getMenus'])->name('menus');
                Route::get('/{menuKey}/tree', [App\Http\Controllers\Api\NavigationApiController::class, 'getNavigationsByMenu'])->name('tree'); // ApiController expects `getNavigationsByMenu`. Note parameters.

                // Menu CRUD
                Route::post('/menus/create', [App\Http\Controllers\Api\NavigationApiController::class, 'createMenu'])->name('create-menu');
                Route::put('/menus/{menu}', [App\Http\Controllers\Api\NavigationApiController::class, 'updateMenu'])->name('update-menu');
                Route::delete('/menus/{menu}', [App\Http\Controllers\Api\NavigationApiController::class, 'destroyMenu'])->name('destroy-menu');

                // Navigation Item CRUD
                Route::post('/items', [App\Http\Controllers\Api\NavigationApiController::class, 'storeItem'])->name('storeItem');
                Route::put('/items/{item}', [App\Http\Controllers\Api\NavigationApiController::class, 'updateItem'])->name('updateItem');
                Route::delete('/items/{item}', [App\Http\Controllers\Api\NavigationApiController::class, 'destroy'])->name('destroy');

                // Reorder
                Route::post('/{menuKey}/reorder', [App\Http\Controllers\Api\NavigationApiController::class, 'reorder'])
                    ->name('reorder')
                    ->where('menuKey', '[a-zA-Z0-9_-]+');
            });


            // Collections
            Route::prefix('collections')->group(function () {
                Route::post('/', [CollectionController::class, 'store'])->name('projects.collections.store')->middleware('permission:create_collection');
                Route::get('/{collection}', [CollectionController::class, 'show'])->name('projects.collections.show');
                Route::get('/{collection}/edit', [CollectionController::class, 'edit'])->name('projects.collections.edit')->middleware('permission:access_collection_settings');
                Route::put('/{collection}', [CollectionController::class, 'update'])->name('projects.collections.update')->middleware('permission:update_collection');
                Route::delete('/{collection}', [CollectionController::class, 'destroy'])->name('projects.collections.destroy')->middleware('permission:delete_collection');
                Route::post('/reorder', [CollectionController::class, 'reorder'])->name('projects.collections.reorder');

                Route::prefix('{collection}')->group(function () {
                    Route::prefix('fields')->group(function () {
                        Route::post('/', [FieldController::class, 'store'])->name('projects.collections.fields.store')->middleware('permission:create_field');
                        Route::put('/{field}', [FieldController::class, 'update'])->name('projects.collections.fields.update')->middleware('permission:update_field');
                        Route::delete('/{field}', [FieldController::class, 'destroy'])->name('projects.collections.fields.destroy')->middleware('permission:delete_field');
                        Route::post('/reorder', [FieldController::class, 'reorder'])->name('projects.collections.fields.reorder')->middleware('permission:update_field');
                    });

                    Route::prefix('content')->group(function () {
                        Route::get('/create', [ContentController::class, 'create'])->name('projects.collections.content.create')->middleware('permission:create_content');
                        Route::post('/', [ContentController::class, 'store'])->name('projects.collections.content.store')->middleware('permission:create_content');
                        Route::get('/{contentEntry}/edit', [ContentController::class, 'edit'])->name('projects.collections.content.edit')->middleware('permission:update_content');
                        Route::put('/{contentEntry}', [ContentController::class, 'update'])->name('projects.collections.content.update')->middleware('permission:update_content');
                        Route::delete('/{contentEntry}', [ContentController::class, 'destroy'])->name('projects.collections.content.destroy')->middleware('permission:move_content_to_trash');
                        Route::delete('/{contentEntry}/force', [ContentController::class, 'forceDestroy'])->name('projects.collections.content.forceDestroy')->middleware('permission:delete_content');
                        Route::post('/{contentEntry}/duplicate', [ContentController::class, 'duplicate'])->name('projects.collections.content.duplicate')->middleware('permission:create_content');
                        Route::get('/search', [ContentController::class, 'search'])->name('projects.collections.content.search');
                        Route::get('/find', [ContentController::class, 'find'])->name('projects.collections.content.find');
                        Route::get('/relation-collection', [ContentController::class, 'getRelationCollection'])->name('projects.collections.content.getRelationCollection');
                        Route::put('/{contentEntry}/restore', [ContentController::class, 'restore'])->name('projects.collections.content.restore')->middleware('permission:update_content');
                    });
                });
            });

            // Asset Manager
            Route::prefix('assets')->group(function () {
                Route::get('/', [AssetController::class, 'index'])->name('assets.index')->middleware('permission:access_assets');
                Route::post('/upload', [AssetController::class, 'upload'])->name('assets.upload')->middleware('permission:upload_asset');
                Route::put('/{asset}/crop', [AssetController::class, 'crop'])->name('assets.crop')->middleware('permission:update_asset');
                Route::delete('/{asset}', [AssetController::class, 'destroy'])->name('assets.destroy')->middleware('permission:delete_asset');
                Route::post('/bulk-delete', [AssetController::class, 'bulkDestroy'])->name('assets.bulk-destroy')->middleware('permission:delete_asset');

                Route::get('/api/index', [AssetController::class, 'apiIndex'])->name('assets.api.index')->middleware('permission:access_assets');
                Route::get('/api/show/{asset}', [AssetController::class, 'apiShow'])->name('assets.api.show')->middleware('permission:access_assets');
                Route::put('/api/{asset}', [AssetController::class, 'apiUpdate'])->name('assets.api.update')->middleware('permission:update_asset');
                Route::delete('/api/{asset}', [AssetController::class, 'apiDestroy'])->name('assets.api.destroy')->middleware('permission:delete_asset');
            });

            // Asset Folders
            Route::prefix('asset-folders')->group(function () {
                Route::get('/', [App\Http\Controllers\AssetFolderController::class, 'index'])->name('asset-folders.index')->middleware('permission:access_assets');
                Route::post('/', [App\Http\Controllers\AssetFolderController::class, 'store'])->name('asset-folders.store')->middleware('permission:upload_asset');
                Route::put('/{folder}', [App\Http\Controllers\AssetFolderController::class, 'update'])->name('asset-folders.update')->middleware('permission:upload_asset');
                Route::delete('/{folder}', [App\Http\Controllers\AssetFolderController::class, 'destroy'])->name('asset-folders.destroy')->middleware('permission:delete_asset');
            });

            // Project Settings
            Route::prefix('settings')->name('projects.settings.')->group(function () {
                Route::get('/', [ProjectSettingsController::class, 'project'])->name('project')->middleware('permission:access_project_settings');
                Route::get('/localization', [ProjectSettingsController::class, 'localization'])->name('localization')->middleware('permission:access_localization_settings');
                Route::get('/user-access', [ProjectSettingsController::class, 'userAccess'])->name('user-access')->middleware('permission:access_user_access_settings');
                Route::get('/api-access', [ProjectSettingsController::class, 'apiAccess'])->name('api-access')->middleware('permission:access_api_access_settings');
                Route::get('/webhooks', [ProjectSettingsController::class, 'webhooks'])->name('webhooks')->middleware('permission:access_webhooks_settings');

                Route::prefix('webhooks')->name('webhooks.')->middleware('permission:access_webhooks_settings')->group(function () {
                    Route::get('/api', [WebhookController::class, 'index'])->name('index');
                    Route::post('/api', [WebhookController::class, 'store'])->name('store');
                    Route::put('/api/{webhook}', [WebhookController::class, 'update'])->name('update');
                    Route::delete('/api/{webhook}', [WebhookController::class, 'destroy'])->name('destroy');
                    Route::get('/{webhook}/logs', [WebhookController::class, 'logs'])->name('logs');
                });

                Route::prefix('locales')->name('locales.')->group(function () {
                    Route::post('/add', [ProjectSettingsController::class, 'addLocale'])->name('add');
                    Route::delete('/{locale}', [ProjectSettingsController::class, 'deleteLocale'])->name('delete');
                    Route::put('/default', [ProjectSettingsController::class, 'setDefaultLocale'])->name('default');
                });

                Route::prefix('members')->name('members.')->group(function () {
                    Route::post('/', [ProjectSettingsController::class, 'addMember'])->name('add');
                    Route::delete('/{user}', [ProjectSettingsController::class, 'removeMember'])->name('remove');
                });

                Route::prefix('tokens')->name('tokens.')->middleware('permission:access_api_access_settings')->group(function () {
                    Route::post('/', [ProjectSettingsController::class, 'createToken'])->name('create');
                    Route::put('/{token}', [ProjectSettingsController::class, 'updateToken'])->name('update');
                    Route::delete('/{token}', [ProjectSettingsController::class, 'deleteToken'])->name('delete');
                });

                Route::post('/toggle-public', [ProjectSettingsController::class, 'togglePublicApi'])->name('toggle-public')->middleware('permission:access_api_access_settings');
            });

            // Update project
            Route::put('/', [ProjectController::class, 'update'])->name('projects.update');

            // Delete project
            Route::delete('/', [ProjectController::class, 'destroy'])->name('projects.destroy')->middleware('permission:delete_project');

            // Clone project
            Route::post('/clone', [ProjectController::class, 'cloneProject'])->name('projects.clone')->middleware('permission:create_project');
        });

        // Templates outside project prefix
        Route::get('/collection-templates', [CollectionTemplateController::class, 'index'])->name('collection-templates.index');
        Route::post('/projects/{project}/collections/{collection}/save-template', [CollectionTemplateController::class, 'storeFromCollection'])->name('collections.saveAsTemplate');

        Route::get('/project-templates', [ProjectTemplateController::class, 'index'])->name('project-templates.index');
        Route::post('/projects/{project}/save-template', [ProjectTemplateController::class, 'storeFromProject'])->name('projects.saveAsTemplate')->middleware('permission:access_project_settings');
    });
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';