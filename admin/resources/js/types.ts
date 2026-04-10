export type User = {
    id: number;
    name: string;
    email: string;
};

export type SiteSetting = {
    id?: number;
    site_name: string;
    site_tagline: string | null;
    hero_title: string;
    hero_body: string;
    contact_email: string | null;
    contact_phone: string | null;
    cta_label: string | null;
    cta_url: string | null;
};

export type ContentEntry = {
    id: number;
    title: string;
    slug: string;
    summary: string | null;
    body: string;
    status: 'draft' | 'published';
    featured: boolean;
    sort_order: number;
    published_at: string | null;
    created_at: string;
    updated_at: string;
};

export type GalleryItem = {
    id: number;
    title: string;
    alt_text: string | null;
    caption: string | null;
    category: string | null;
    file_path: string;
    mime_type: string | null;
    file_size: number | null;
    status: 'draft' | 'published';
    sort_order: number;
    image_url: string | null;
    created_at: string;
    updated_at: string;
};
