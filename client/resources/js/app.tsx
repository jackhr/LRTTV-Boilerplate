import { useEffect, useMemo, useState } from 'react';
import http from './bootstrap';
import type { ContentEntry, GalleryItem, SiteSetting } from './types';

type BootstrapPayload = {
    siteSetting: SiteSetting;
    contentEntries: ContentEntry[];
    galleryItems: GalleryItem[];
};

const fallbackSiteSetting: SiteSetting = {
    site_name: 'Boilerplate Site',
    site_tagline: 'Laravel + React + TypeScript + Tailwind + Vite',
    hero_title: 'Start from a reusable full-stack baseline.',
    hero_body: 'This client app reads the same database and shared gallery that the admin app controls.',
    contact_email: 'hello@example.com',
    contact_phone: '+1 (555) 000-0000',
    cta_label: 'Browse content',
    cta_url: '#content',
};

function formatDate(value: string | null): string {
    if (!value) {
        return 'Draft';
    }

    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export default function App(): JSX.Element {
    const [payload, setPayload] = useState<BootstrapPayload>({
        siteSetting: fallbackSiteSetting,
        contentEntries: [],
        galleryItems: [],
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        void (async () => {
            try {
                const response = await http.get<BootstrapPayload>('/api/bootstrap');
                setPayload(response.data);
            } catch {
                setError('Unable to load the shared content feed.');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const featuredEntries = useMemo(
        () => payload.contentEntries.filter((entry) => entry.featured),
        [payload.contentEntries]
    );

    const adminUrl = import.meta.env.VITE_ADMIN_URL;

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4 text-stone-700">
                <div className="rounded-md border border-stone-300 bg-white px-6 py-4 text-sm">
                    Loading client preview...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-100 text-stone-900">
            <header className="border-b border-stone-300 bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-emerald-700">
                            {payload.siteSetting.site_tagline}
                        </p>
                        <h1 className="mt-2 text-2xl font-semibold">{payload.siteSetting.site_name}</h1>
                    </div>
                    <nav className="flex flex-wrap gap-3 text-sm">
                        <a className="rounded-md px-3 py-2 hover:bg-stone-100" href="#content">
                            Content
                        </a>
                        <a className="rounded-md px-3 py-2 hover:bg-stone-100" href="#gallery">
                            Gallery
                        </a>
                        <a className="rounded-md px-3 py-2 hover:bg-stone-100" href="#contact">
                            Contact
                        </a>
                        {typeof adminUrl === 'string' && adminUrl.length > 0 ? (
                            <a
                                className="rounded-md bg-emerald-600 px-3 py-2 font-medium text-white transition hover:bg-emerald-500"
                                href={adminUrl}
                            >
                                Admin
                            </a>
                        ) : null}
                    </nav>
                </div>
            </header>

            <main>
                <section className="border-b border-stone-300 bg-gradient-to-br from-white via-stone-100 to-amber-100">
                    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 lg:grid-cols-[1.1fr,0.9fr] lg:items-end">
                        <div>
                            <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-700">
                                Shared client surface
                            </p>
                            <h2 className="mt-4 text-4xl font-semibold leading-tight text-stone-950">
                                {payload.siteSetting.hero_title}
                            </h2>
                            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-700">
                                {payload.siteSetting.hero_body}
                            </p>
                            {payload.siteSetting.cta_label && payload.siteSetting.cta_url ? (
                                <a
                                    href={payload.siteSetting.cta_url}
                                    className="mt-8 inline-flex rounded-md bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
                                >
                                    {payload.siteSetting.cta_label}
                                </a>
                            ) : null}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {[
                                ['Entries', String(payload.contentEntries.length)],
                                ['Featured', String(featuredEntries.length)],
                                ['Images', String(payload.galleryItems.length)],
                                ['Status', error ? 'Degraded' : 'Healthy'],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="rounded-md border border-stone-300 bg-white p-5 shadow-sm"
                                >
                                    <p className="text-sm text-stone-500">{label}</p>
                                    <p className="mt-3 text-3xl font-semibold text-stone-950">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="content" className="mx-auto max-w-6xl px-4 py-14">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-700">
                                Published content
                            </p>
                            <h2 className="mt-2 text-3xl font-semibold text-stone-950">Entries from the admin app</h2>
                        </div>
                        {error ? (
                            <p className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                {error}
                            </p>
                        ) : null}
                    </div>

                    <div className="mt-8 grid gap-4 lg:grid-cols-3">
                        {payload.contentEntries.length === 0 ? (
                            <div className="rounded-md border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-600 lg:col-span-3">
                                The admin side has not published any entries yet.
                            </div>
                        ) : (
                            payload.contentEntries.map((entry) => (
                                <article key={entry.id} className="rounded-md border border-stone-300 bg-white p-5 shadow-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="rounded-md bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
                                            {entry.featured ? 'Featured' : 'Standard'}
                                        </span>
                                        <span className="text-xs text-stone-500">{formatDate(entry.published_at)}</span>
                                    </div>
                                    <h3 className="mt-4 text-xl font-semibold text-stone-950">{entry.title}</h3>
                                    <p className="mt-3 text-sm leading-6 text-stone-700">
                                        {entry.summary || entry.body}
                                    </p>
                                    <p className="mt-4 text-xs uppercase tracking-[0.16em] text-stone-500">
                                        /{entry.slug}
                                    </p>
                                </article>
                            ))
                        )}
                    </div>
                </section>

                <section id="gallery" className="border-y border-stone-300 bg-white">
                    <div className="mx-auto max-w-6xl px-4 py-14">
                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-amber-700">
                            Shared gallery
                        </p>
                        <h2 className="mt-2 text-3xl font-semibold text-stone-950">Images served from the root gallery</h2>

                        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {payload.galleryItems.length === 0 ? (
                                <div className="rounded-md border border-dashed border-stone-300 bg-stone-50 p-6 text-sm text-stone-600 sm:col-span-2 lg:col-span-3">
                                    Upload an image in the admin app to populate the shared gallery.
                                </div>
                            ) : (
                                payload.galleryItems.map((item) => (
                                    <figure key={item.id} className="overflow-hidden rounded-md border border-stone-300 bg-stone-50">
                                        <div className="aspect-[4/3] bg-stone-200">
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.alt_text ?? item.title}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center text-sm text-stone-500">
                                                    Missing image
                                                </div>
                                            )}
                                        </div>
                                        <figcaption className="p-4">
                                            <div className="flex items-center justify-between gap-3">
                                                <h3 className="font-semibold text-stone-950">{item.title}</h3>
                                                <span className="text-xs uppercase tracking-[0.16em] text-stone-500">
                                                    {item.category || 'uncategorized'}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm leading-6 text-stone-700">
                                                {item.caption || 'No caption supplied.'}
                                            </p>
                                        </figcaption>
                                    </figure>
                                ))
                            )}
                        </div>
                    </div>
                </section>

                <section id="contact" className="mx-auto max-w-6xl px-4 py-14">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-md border border-stone-300 bg-white p-6 shadow-sm">
                            <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-700">
                                Contact
                            </p>
                            <div className="mt-4 space-y-2 text-sm text-stone-700">
                                <p>{payload.siteSetting.contact_email || 'Set a contact email in admin.'}</p>
                                <p>{payload.siteSetting.contact_phone || 'Set a contact number in admin.'}</p>
                            </div>
                        </div>
                        <div className="rounded-md border border-stone-300 bg-amber-50 p-6 shadow-sm">
                            <p className="text-sm font-medium uppercase tracking-[0.18em] text-amber-800">
                                Boilerplate note
                            </p>
                            <p className="mt-4 text-sm leading-7 text-stone-700">
                                The client app is intentionally generic. Replace the seeded content types, routes, and
                                layout blocks with project-specific entities once you start a real build.
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
