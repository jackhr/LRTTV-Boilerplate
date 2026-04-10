<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentEntryController;
use App\Http\Controllers\Api\GalleryItemController;
use App\Http\Controllers\Api\SiteSettingController;
use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function (): void {
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth')->group(function (): void {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/site-settings', [SiteSettingController::class, 'show']);
        Route::put('/site-settings', [SiteSettingController::class, 'update']);
        Route::apiResource('content-entries', ContentEntryController::class);
        Route::apiResource('gallery-items', GalleryItemController::class);
    });
});

Route::get('/{any?}', SpaController::class)->where('any', '^(?!api).*$');
