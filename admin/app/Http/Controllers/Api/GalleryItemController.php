<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GalleryItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class GalleryItemController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'galleryItems' => GalleryItem::query()
                ->orderBy('sort_order')
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $galleryItem = GalleryItem::query()->create($this->validatedData($request));

        return response()->json([
            'galleryItem' => $galleryItem,
        ], 201);
    }

    public function show(GalleryItem $galleryItem): JsonResponse
    {
        return response()->json([
            'galleryItem' => $galleryItem,
        ]);
    }

    public function update(Request $request, GalleryItem $galleryItem): JsonResponse
    {
        $oldPath = $galleryItem->file_path;

        $galleryItem->update($this->validatedData($request, $galleryItem));

        if ($oldPath !== $galleryItem->file_path) {
            $this->deleteFromGallery($oldPath);
        }

        return response()->json([
            'galleryItem' => $galleryItem->fresh(),
        ]);
    }

    public function destroy(GalleryItem $galleryItem): JsonResponse
    {
        $this->deleteFromGallery($galleryItem->file_path);
        $galleryItem->delete();

        return response()->json([
            'ok' => true,
        ]);
    }

    private function validatedData(Request $request, ?GalleryItem $galleryItem = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'caption' => ['nullable', 'string'],
            'category' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => [$galleryItem ? 'nullable' : 'required', 'file', 'image', 'max:5120'],
        ]);

        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        if ($request->hasFile('image')) {
            $validated = array_merge($validated, $this->storeImage($request->file('image')));
        } elseif ($galleryItem) {
            $validated['file_path'] = $galleryItem->file_path;
            $validated['mime_type'] = $galleryItem->mime_type;
            $validated['file_size'] = $galleryItem->file_size;
        }

        unset($validated['image']);

        return $validated;
    }

    private function storeImage(UploadedFile $file): array
    {
        $galleryRoot = rtrim((string) config('shared.gallery_root'), DIRECTORY_SEPARATOR);
        $relativeDirectory = 'uploads'.DIRECTORY_SEPARATOR.now()->format('Y').DIRECTORY_SEPARATOR.now()->format('m');
        $absoluteDirectory = $galleryRoot.DIRECTORY_SEPARATOR.$relativeDirectory;

        File::ensureDirectoryExists($absoluteDirectory);

        $extension = $file->getClientOriginalExtension();
        $filename = (string) Str::uuid();
        $filename .= $extension ? '.'.$extension : '';

        $file->move($absoluteDirectory, $filename);

        return [
            'file_path' => str_replace(DIRECTORY_SEPARATOR, '/', $relativeDirectory.DIRECTORY_SEPARATOR.$filename),
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
        ];
    }

    private function deleteFromGallery(?string $filePath): void
    {
        if (! $filePath) {
            return;
        }

        $absolutePath = rtrim((string) config('shared.gallery_root'), DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR.ltrim($filePath, DIRECTORY_SEPARATOR);

        if (File::exists($absolutePath)) {
            File::delete($absolutePath);
        }
    }
}
