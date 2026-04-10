<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentEntry;
use App\Models\GalleryItem;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class BootstrapController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'siteSetting' => SiteSetting::query()->first() ?? SiteSetting::defaultAttributes(),
            'contentEntries' => ContentEntry::query()
                ->published()
                ->orderByDesc('featured')
                ->orderBy('sort_order')
                ->orderByDesc('published_at')
                ->get(),
            'galleryItems' => GalleryItem::query()
                ->published()
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->get(),
        ]);
    }
}
