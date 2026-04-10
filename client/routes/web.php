<?php

use App\Http\Controllers\Api\BootstrapController;
use App\Http\Controllers\SpaController;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function (): void {
    Route::get('/bootstrap', BootstrapController::class);
});

Route::get('/{any?}', SpaController::class)->where('any', '^(?!api).*$');
