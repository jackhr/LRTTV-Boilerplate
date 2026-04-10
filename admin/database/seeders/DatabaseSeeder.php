<?php

namespace Database\Seeders;

use App\Models\ContentEntry;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@example.com')],
            [
                'name' => env('ADMIN_NAME', 'Boilerplate Admin'),
                'password' => env('ADMIN_PASSWORD', 'password'),
            ]
        );

        SiteSetting::query()->firstOrCreate([], SiteSetting::defaultAttributes());

        ContentEntry::query()->firstOrCreate(
            ['slug' => 'build-faster'],
            [
                'title' => 'Build Faster',
                'summary' => 'A generic content entity seeded into the shared database.',
                'body' => 'Swap this entry for case studies, service blurbs, announcements, or any other structured content you want the client app to present.',
                'status' => 'published',
                'featured' => true,
                'sort_order' => 1,
                'published_at' => now(),
            ]
        );

        ContentEntry::query()->firstOrCreate(
            ['slug' => 'manage-content'],
            [
                'title' => 'Manage Content',
                'summary' => 'The admin app owns CRUD for content entries, media, and the site shell.',
                'body' => 'Use this second seeded row as a reminder that the public client is reading the same shared database as the admin side.',
                'status' => 'published',
                'featured' => false,
                'sort_order' => 2,
                'published_at' => now(),
            ]
        );
    }
}
