<?php

return [
    'gallery_root' => env('SHARED_GALLERY_PATH', dirname(base_path()).DIRECTORY_SEPARATOR.'gallery'),
    'gallery_url' => env('SHARED_GALLERY_URL', '/gallery'),
];
