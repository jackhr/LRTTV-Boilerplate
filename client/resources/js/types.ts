export type SiteSetting = {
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
};

export type GalleryItem = {
    id: number;
    title: string;
    alt_text: string | null;
    caption: string | null;
    category: string | null;
    image_url: string | null;
};
