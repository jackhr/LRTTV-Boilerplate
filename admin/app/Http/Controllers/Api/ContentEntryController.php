<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentEntry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContentEntryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'contentEntries' => ContentEntry::query()
                ->orderByDesc('featured')
                ->orderBy('sort_order')
                ->orderByDesc('published_at')
                ->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $contentEntry = ContentEntry::query()->create($this->validatedData($request));

        return response()->json([
            'contentEntry' => $contentEntry,
        ], 201);
    }

    public function show(ContentEntry $contentEntry): JsonResponse
    {
        return response()->json([
            'contentEntry' => $contentEntry,
        ]);
    }

    public function update(Request $request, ContentEntry $contentEntry): JsonResponse
    {
        $contentEntry->update($this->validatedData($request, $contentEntry));

        return response()->json([
            'contentEntry' => $contentEntry->fresh(),
        ]);
    }

    public function destroy(ContentEntry $contentEntry): JsonResponse
    {
        $contentEntry->delete();

        return response()->json([
            'ok' => true,
        ]);
    }

    private function validatedData(Request $request, ?ContentEntry $contentEntry = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('content_entries', 'slug')->ignore($contentEntry?->id),
            ],
            'summary' => ['nullable', 'string'],
            'body' => ['required', 'string'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'featured' => ['sometimes', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'published_at' => ['nullable', 'date'],
        ]);

        $validated['featured'] = $request->boolean('featured');
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        if ($validated['status'] !== 'published') {
            $validated['published_at'] = null;
        } elseif (empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        return $validated;
    }
}
