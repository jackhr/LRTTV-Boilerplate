<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SiteSettingController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json([
            'siteSetting' => $this->resolveSiteSetting(),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $siteSetting = $this->resolveSiteSetting();

        $siteSetting->update($request->validate([
            'site_name' => ['required', 'string', 'max:255'],
            'site_tagline' => ['nullable', 'string', 'max:255'],
            'hero_title' => ['required', 'string', 'max:255'],
            'hero_body' => ['required', 'string'],
            'contact_email' => ['nullable', 'email'],
            'contact_phone' => ['nullable', 'string', 'max:255'],
            'cta_label' => ['nullable', 'string', 'max:255'],
            'cta_url' => ['nullable', 'string', 'max:255'],
        ]));

        return response()->json([
            'siteSetting' => $siteSetting->fresh(),
        ]);
    }

    private function resolveSiteSetting(): SiteSetting
    {
        return SiteSetting::query()->first() ?? SiteSetting::query()->create(SiteSetting::defaultAttributes());
    }
}
