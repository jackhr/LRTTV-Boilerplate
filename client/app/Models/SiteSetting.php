<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'site_name',
        'site_tagline',
        'hero_title',
        'hero_body',
        'contact_email',
        'contact_phone',
        'cta_label',
        'cta_url',
    ];

    public static function defaultAttributes(): array
    {
        return [
            'site_name' => 'Boilerplate Site',
            'site_tagline' => 'Laravel + React + TypeScript + Tailwind + Vite',
            'hero_title' => 'Start from a reusable full-stack baseline.',
            'hero_body' => 'This boilerplate ships with a public client app, a private admin app, shared media, and generic content entities you can shape into the next build.',
            'contact_email' => 'hello@example.com',
            'contact_phone' => '+1 (555) 000-0000',
            'cta_label' => 'Browse content',
            'cta_url' => '#content',
        ];
    }
}
