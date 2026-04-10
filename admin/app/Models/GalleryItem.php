<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class GalleryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'alt_text',
        'caption',
        'category',
        'file_path',
        'mime_type',
        'file_size',
        'status',
        'sort_order',
    ];

    protected $appends = [
        'image_url',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function getImageUrlAttribute(): ?string
    {
        if (! $this->file_path) {
            return null;
        }

        $base = rtrim((string) config('shared.gallery_url', '/gallery'), '/');
        $segments = array_map(
            static fn (string $segment): string => rawurlencode($segment),
            explode('/', ltrim($this->file_path, '/'))
        );

        return $base.'/'.implode('/', $segments);
    }
}
