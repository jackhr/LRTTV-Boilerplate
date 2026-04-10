import { isAxiosError } from 'axios';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
    BrowserRouter,
    NavLink,
    Navigate,
    Outlet,
    Route,
    Routes,
    useNavigate,
} from 'react-router-dom';
import http from './bootstrap';
import type { ContentEntry, GalleryItem, SiteSetting, User } from './types';

type EntryForm = {
    title: string;
    slug: string;
    summary: string;
    body: string;
    status: 'draft' | 'published';
    featured: boolean;
    sort_order: number;
    published_at: string;
};

type GalleryForm = {
    title: string;
    alt_text: string;
    caption: string;
    category: string;
    status: 'draft' | 'published';
    sort_order: number;
};

const emptySiteSetting: SiteSetting = {
    site_name: 'Boilerplate Site',
    site_tagline: 'Laravel + React + TypeScript + Tailwind + Vite',
    hero_title: 'Start from a reusable full-stack baseline.',
    hero_body: 'This boilerplate ships with a public client app, a private admin app, shared media, and generic content entities you can shape into the next build.',
    contact_email: 'hello@example.com',
    contact_phone: '+1 (555) 000-0000',
    cta_label: 'Browse content',
    cta_url: '#content',
};

const emptyEntryForm = (): EntryForm => ({
    title: '',
    slug: '',
    summary: '',
    body: '',
    status: 'draft',
    featured: false,
    sort_order: 0,
    published_at: '',
});

const emptyGalleryForm = (): GalleryForm => ({
    title: '',
    alt_text: '',
    caption: '',
    category: '',
    status: 'draft',
    sort_order: 0,
});

function errorMessage(error: unknown, fallback: string): string {
    if (isAxiosError(error)) {
        const firstFieldError = error.response?.data?.errors
            ? Object.values(error.response.data.errors)[0]
            : null;

        if (Array.isArray(firstFieldError) && firstFieldError.length > 0) {
            return String(firstFieldError[0]);
        }

        if (typeof error.response?.data?.message === 'string') {
            return error.response.data.message;
        }
    }

    return fallback;
}

function toDateTimeLocal(value: string | null): string {
    if (!value) {
        return '';
    }

    return new Date(value).toISOString().slice(0, 16);
}

function fromDateTimeLocal(value: string): string | null {
    return value ? new Date(value).toISOString() : null;
}

function formatDate(value: string | null): string {
    if (!value) {
        return 'Not scheduled';
    }

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function formatBytes(value: number | null): string {
    if (!value) {
        return 'Unknown size';
    }

    const units = ['B', 'KB', 'MB', 'GB'];
    let size = value;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex += 1;
    }

    return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function classNames(...values: Array<string | false | null | undefined>): string {
    return values.filter(Boolean).join(' ');
}

function RequireAuth({
    booting,
    user,
}: {
    booting: boolean;
    user: User | null;
}): JSX.Element {
    if (booting) {
        return <LoadingScreen label="Checking session" />;
    }

    return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function Shell({
    user,
    onLogout,
}: {
    user: User;
    onLogout: () => Promise<void>;
}): JSX.Element {
    const navigate = useNavigate();
    const clientUrl = import.meta.env.VITE_CLIENT_URL;

    async function handleLogout(): Promise<void> {
        await onLogout();
        navigate('/login', { replace: true });
    }

    return (
        <div className="min-h-screen bg-stone-950 text-stone-100">
            <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 lg:flex-row lg:gap-6">
                <aside className="mb-6 w-full rounded-md border border-stone-800 bg-stone-900 p-4 lg:mb-0 lg:w-72 lg:self-start">
                    <div className="mb-6">
                        <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">Admin</p>
                        <h1 className="mt-2 text-2xl font-semibold text-stone-50">Boilerplate CMS</h1>
                        <p className="mt-2 text-sm text-stone-400">{user.email}</p>
                    </div>

                    <nav className="space-y-2">
                        {[
                            ['/dashboard', 'Dashboard'],
                            ['/content', 'Content'],
                            ['/gallery', 'Gallery'],
                            ['/settings', 'Settings'],
                        ].map(([href, label]) => (
                            <NavLink
                                key={href}
                                to={href}
                                className={({ isActive }) =>
                                    classNames(
                                        'block rounded-md px-3 py-2 text-sm font-medium transition',
                                        isActive
                                            ? 'bg-emerald-500 text-stone-950'
                                            : 'bg-stone-800/60 text-stone-200 hover:bg-stone-800'
                                    )
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="mt-6 space-y-3 border-t border-stone-800 pt-4">
                        {typeof clientUrl === 'string' && clientUrl.length > 0 ? (
                            <a
                                href={clientUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="block rounded-md border border-stone-700 px-3 py-2 text-sm text-stone-200 transition hover:border-amber-400 hover:text-amber-300"
                            >
                                Open client preview
                            </a>
                        ) : null}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full rounded-md border border-stone-700 px-3 py-2 text-sm text-stone-200 transition hover:border-rose-400 hover:text-rose-300"
                        >
                            Sign out
                        </button>
                    </div>
                </aside>

                <main className="flex-1">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function LoadingScreen({ label }: { label: string }): JSX.Element {
    return (
        <div className="flex min-h-screen items-center justify-center bg-stone-950 px-4 text-stone-100">
            <div className="rounded-md border border-stone-800 bg-stone-900 px-6 py-5 text-sm text-stone-300">
                {label}...
            </div>
        </div>
    );
}

function Panel({
    title,
    children,
    actions,
}: {
    title: string;
    children: React.ReactNode;
    actions?: React.ReactNode;
}): JSX.Element {
    return (
        <section className="rounded-md border border-stone-800 bg-stone-900 p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-stone-50">{title}</h2>
                {actions}
            </div>
            {children}
        </section>
    );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>): JSX.Element {
    return (
        <input
            {...props}
            className={classNames(
                'w-full rounded-md border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-emerald-400',
                props.className
            )}
        />
    );
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>): JSX.Element {
    return (
        <textarea
            {...props}
            className={classNames(
                'min-h-[140px] w-full rounded-md border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 placeholder:text-stone-500 focus:border-emerald-400',
                props.className
            )}
        />
    );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>): JSX.Element {
    return (
        <select
            {...props}
            className={classNames(
                'w-full rounded-md border border-stone-700 bg-stone-950 px-3 py-2 text-sm text-stone-100 focus:border-emerald-400',
                props.className
            )}
        />
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}): JSX.Element {
    return (
        <label className="block space-y-2">
            <span className="text-sm font-medium text-stone-200">{label}</span>
            {children}
        </label>
    );
}

function StatusBadge({ status }: { status: 'draft' | 'published' }): JSX.Element {
    return (
        <span
            className={classNames(
                'inline-flex rounded-md px-2 py-1 text-xs font-medium',
                status === 'published'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
            )}
        >
            {status}
        </span>
    );
}

function LoginPage({
    user,
    booting,
    onLoggedIn,
}: {
    user: User | null;
    booting: boolean;
    onLoggedIn: () => Promise<void>;
}): JSX.Element {
    const navigate = useNavigate();
    const [email, setEmail] = useState('admin@example.com');
    const [password, setPassword] = useState('password');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (booting) {
        return <LoadingScreen label="Checking session" />;
    }

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            await http.post('/api/login', { email, password });
            await onLoggedIn();
            navigate('/dashboard', { replace: true });
        } catch (submissionError) {
            setError(errorMessage(submissionError, 'Unable to sign in.'));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-stone-950 px-4 py-10">
            <div className="w-full max-w-md rounded-md border border-stone-800 bg-stone-900 p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">Boilerplate Admin</p>
                <h1 className="mt-2 text-3xl font-semibold text-stone-50">Sign in</h1>
                <p className="mt-2 text-sm text-stone-400">
                    Default seeded credentials are prefilled so you can verify the scaffold quickly.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <Field label="Email">
                        <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
                    </Field>

                    <Field label="Password">
                        <Input
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            type="password"
                        />
                    </Field>

                    {error ? (
                        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                            {error}
                        </div>
                    ) : null}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>
            </div>
        </div>
    );
}

function DashboardPage(): JSX.Element {
    const [siteSetting, setSiteSetting] = useState<SiteSetting>(emptySiteSetting);
    const [contentCount, setContentCount] = useState(0);
    const [galleryCount, setGalleryCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        void (async () => {
            try {
                const [settingsResponse, contentResponse, galleryResponse] = await Promise.all([
                    http.get<{ siteSetting: SiteSetting }>('/api/site-settings'),
                    http.get<{ contentEntries: ContentEntry[] }>('/api/content-entries'),
                    http.get<{ galleryItems: GalleryItem[] }>('/api/gallery-items'),
                ]);

                setSiteSetting(settingsResponse.data.siteSetting);
                setContentCount(contentResponse.data.contentEntries.length);
                setGalleryCount(galleryResponse.data.galleryItems.length);
            } catch (dashboardError) {
                setError(errorMessage(dashboardError, 'Unable to load dashboard data.'));
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return <LoadingPanel label="Loading dashboard" />;
    }

    return (
        <div className="space-y-6">
            <div className="rounded-md border border-stone-800 bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950 p-6">
                <p className="text-sm text-emerald-300">{siteSetting.site_tagline}</p>
                <h1 className="mt-2 text-3xl font-semibold text-stone-50">{siteSetting.site_name}</h1>
                <p className="mt-3 max-w-3xl text-sm leading-6 text-stone-300">{siteSetting.hero_body}</p>
            </div>

            {error ? (
                <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                </div>
            ) : null}

            <div className="grid gap-4 md:grid-cols-3">
                {[
                    ['Content entries', String(contentCount)],
                    ['Gallery items', String(galleryCount)],
                    ['Primary contact', siteSetting.contact_email ?? 'Unassigned'],
                ].map(([label, value]) => (
                    <Panel key={label} title={label}>
                        <p className="text-2xl font-semibold text-stone-50">{value}</p>
                    </Panel>
                ))}
            </div>
        </div>
    );
}

function ContentPage(): JSX.Element {
    const [entries, setEntries] = useState<ContentEntry[]>([]);
    const [form, setForm] = useState<EntryForm>(emptyEntryForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const publishedCount = useMemo(
        () => entries.filter((entry) => entry.status === 'published').length,
        [entries]
    );

    async function loadEntries(): Promise<void> {
        const response = await http.get<{ contentEntries: ContentEntry[] }>('/api/content-entries');
        setEntries(response.data.contentEntries);
    }

    useEffect(() => {
        void (async () => {
            try {
                await loadEntries();
            } catch (loadError) {
                setError(errorMessage(loadError, 'Unable to load content entries.'));
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    function patchForm<K extends keyof EntryForm>(key: K, value: EntryForm[K]): void {
        setForm((current) => ({ ...current, [key]: value }));
    }

    function beginCreate(): void {
        setEditingId(null);
        setForm(emptyEntryForm());
    }

    function beginEdit(entry: ContentEntry): void {
        setEditingId(entry.id);
        setForm({
            title: entry.title,
            slug: entry.slug,
            summary: entry.summary ?? '',
            body: entry.body,
            status: entry.status,
            featured: entry.featured,
            sort_order: entry.sort_order,
            published_at: toDateTimeLocal(entry.published_at),
        });
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const payload = {
                ...form,
                published_at: fromDateTimeLocal(form.published_at),
            };

            if (editingId) {
                await http.put(`/api/content-entries/${editingId}`, payload);
            } else {
                await http.post('/api/content-entries', payload);
            }

            await loadEntries();
            beginCreate();
        } catch (submitError) {
            setError(errorMessage(submitError, 'Unable to save the content entry.'));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: number): Promise<void> {
        if (!window.confirm('Delete this entry?')) {
            return;
        }

        try {
            await http.delete(`/api/content-entries/${id}`);
            await loadEntries();
            if (editingId === id) {
                beginCreate();
            }
        } catch (deleteError) {
            setError(errorMessage(deleteError, 'Unable to delete the content entry.'));
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-semibold text-stone-50">Content entries</h1>
                    <p className="mt-2 text-sm text-stone-400">
                        {entries.length} total, {publishedCount} published.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={beginCreate}
                    className="rounded-md border border-stone-700 px-4 py-2 text-sm text-stone-100 transition hover:border-emerald-400 hover:text-emerald-300"
                >
                    New entry
                </button>
            </div>

            {error ? (
                <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                </div>
            ) : null}

            <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
                <Panel title="Library">
                    {loading ? (
                        <p className="text-sm text-stone-400">Loading entries...</p>
                    ) : entries.length === 0 ? (
                        <p className="text-sm text-stone-400">No entries yet. Create the first one from the form.</p>
                    ) : (
                        <div className="space-y-3">
                            {entries.map((entry) => (
                                <article
                                    key={entry.id}
                                    className="rounded-md border border-stone-800 bg-stone-950/70 p-4"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold text-stone-50">{entry.title}</h3>
                                            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-stone-500">
                                                /{entry.slug}
                                            </p>
                                        </div>
                                        <StatusBadge status={entry.status} />
                                    </div>
                                    <p className="mt-3 text-sm leading-6 text-stone-300">
                                        {entry.summary || entry.body.slice(0, 140)}
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-stone-500">
                                        <span>{entry.featured ? 'Featured' : 'Standard'}</span>
                                        <span>Sort {entry.sort_order}</span>
                                        <span>{formatDate(entry.published_at)}</span>
                                    </div>
                                    <div className="mt-4 flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => beginEdit(entry)}
                                            className="rounded-md border border-stone-700 px-3 py-2 text-xs text-stone-100 transition hover:border-emerald-400 hover:text-emerald-300"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(entry.id)}
                                            className="rounded-md border border-stone-700 px-3 py-2 text-xs text-stone-100 transition hover:border-rose-400 hover:text-rose-300"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </Panel>

                <Panel title={editingId ? 'Edit entry' : 'Create entry'}>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <Field label="Title">
                            <Input
                                value={form.title}
                                onChange={(event) => patchForm('title', event.target.value)}
                                placeholder="Feature launch"
                            />
                        </Field>

                        <Field label="Slug">
                            <Input
                                value={form.slug}
                                onChange={(event) => patchForm('slug', event.target.value)}
                                placeholder="feature-launch"
                            />
                        </Field>

                        <Field label="Summary">
                            <TextArea
                                value={form.summary}
                                onChange={(event) => patchForm('summary', event.target.value)}
                                className="min-h-[100px]"
                            />
                        </Field>

                        <Field label="Body">
                            <TextArea
                                value={form.body}
                                onChange={(event) => patchForm('body', event.target.value)}
                            />
                        </Field>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Status">
                                <Select
                                    value={form.status}
                                    onChange={(event) =>
                                        patchForm('status', event.target.value as EntryForm['status'])
                                    }
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </Select>
                            </Field>

                            <Field label="Publish at">
                                <Input
                                    type="datetime-local"
                                    value={form.published_at}
                                    onChange={(event) => patchForm('published_at', event.target.value)}
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Sort order">
                                <Input
                                    type="number"
                                    value={form.sort_order}
                                    onChange={(event) =>
                                        patchForm('sort_order', Number(event.target.value || 0))
                                    }
                                />
                            </Field>

                            <label className="flex items-center gap-3 rounded-md border border-stone-800 bg-stone-950 px-3 py-2 text-sm text-stone-200">
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(event) => patchForm('featured', event.target.checked)}
                                    className="h-4 w-4 rounded border-stone-600 bg-stone-900 text-emerald-400"
                                />
                                Feature this entry
                            </label>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400 disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : editingId ? 'Update entry' : 'Create entry'}
                            </button>
                            {editingId ? (
                                <button
                                    type="button"
                                    onClick={beginCreate}
                                    className="rounded-md border border-stone-700 px-4 py-2 text-sm text-stone-100 transition hover:border-stone-500"
                                >
                                    Cancel
                                </button>
                            ) : null}
                        </div>
                    </form>
                </Panel>
            </div>
        </div>
    );
}

function GalleryPage(): JSX.Element {
    const [items, setItems] = useState<GalleryItem[]>([]);
    const [form, setForm] = useState<GalleryForm>(emptyGalleryForm);
    const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function loadItems(): Promise<void> {
        const response = await http.get<{ galleryItems: GalleryItem[] }>('/api/gallery-items');
        setItems(response.data.galleryItems);
    }

    useEffect(() => {
        void (async () => {
            try {
                await loadItems();
            } catch (loadError) {
                setError(errorMessage(loadError, 'Unable to load gallery items.'));
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    function beginCreate(): void {
        setEditingItem(null);
        setSelectedFile(null);
        setForm(emptyGalleryForm());
    }

    function beginEdit(item: GalleryItem): void {
        setEditingItem(item);
        setSelectedFile(null);
        setForm({
            title: item.title,
            alt_text: item.alt_text ?? '',
            caption: item.caption ?? '',
            category: item.category ?? '',
            status: item.status,
            sort_order: item.sort_order,
        });
    }

    function patchForm<K extends keyof GalleryForm>(key: K, value: GalleryForm[K]): void {
        setForm((current) => ({ ...current, [key]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('title', form.title);
            formData.append('alt_text', form.alt_text);
            formData.append('caption', form.caption);
            formData.append('category', form.category);
            formData.append('status', form.status);
            formData.append('sort_order', String(form.sort_order));

            if (selectedFile) {
                formData.append('image', selectedFile);
            }

            if (editingItem) {
                formData.append('_method', 'PUT');
                await http.post(`/api/gallery-items/${editingItem.id}`, formData);
            } else {
                await http.post('/api/gallery-items', formData);
            }

            await loadItems();
            beginCreate();
        } catch (submitError) {
            setError(errorMessage(submitError, 'Unable to save the gallery item.'));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: number): Promise<void> {
        if (!window.confirm('Delete this gallery item and its file?')) {
            return;
        }

        try {
            await http.delete(`/api/gallery-items/${id}`);
            await loadItems();
            if (editingItem?.id === id) {
                beginCreate();
            }
        } catch (deleteError) {
            setError(errorMessage(deleteError, 'Unable to delete the gallery item.'));
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-semibold text-stone-50">Gallery</h1>
                    <p className="mt-2 text-sm text-stone-400">
                        Shared uploads are written to the root gallery folder and exposed to both apps by symlink.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={beginCreate}
                    className="rounded-md border border-stone-700 px-4 py-2 text-sm text-stone-100 transition hover:border-emerald-400 hover:text-emerald-300"
                >
                    New item
                </button>
            </div>

            {error ? (
                <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                </div>
            ) : null}

            <div className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
                <Panel title="Media library">
                    {loading ? (
                        <p className="text-sm text-stone-400">Loading gallery items...</p>
                    ) : items.length === 0 ? (
                        <p className="text-sm text-stone-400">No uploads yet. Add an image from the form.</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {items.map((item) => (
                                <article
                                    key={item.id}
                                    className="rounded-md border border-stone-800 bg-stone-950/70 p-3"
                                >
                                    <div className="aspect-[4/3] overflow-hidden rounded-md bg-stone-900">
                                        {item.image_url ? (
                                            <img
                                                src={item.image_url}
                                                alt={item.alt_text ?? item.title}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-xs text-stone-500">
                                                Missing preview
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-3 space-y-2">
                                        <div className="flex items-center justify-between gap-3">
                                            <h3 className="font-semibold text-stone-50">{item.title}</h3>
                                            <StatusBadge status={item.status} />
                                        </div>
                                        <p className="text-xs text-stone-500">
                                            {item.category || 'Uncategorized'} • {formatBytes(item.file_size)}
                                        </p>
                                        <p className="text-sm leading-6 text-stone-300">
                                            {item.caption || 'No caption yet.'}
                                        </p>
                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() => beginEdit(item)}
                                                className="rounded-md border border-stone-700 px-3 py-2 text-xs text-stone-100 transition hover:border-emerald-400 hover:text-emerald-300"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item.id)}
                                                className="rounded-md border border-stone-700 px-3 py-2 text-xs text-stone-100 transition hover:border-rose-400 hover:text-rose-300"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </Panel>

                <Panel title={editingItem ? 'Edit media item' : 'Add media item'}>
                    <form className="space-y-4" onSubmit={handleSubmit}>
                        <Field label="Title">
                            <Input
                                value={form.title}
                                onChange={(event) => patchForm('title', event.target.value)}
                                placeholder="Harbour view"
                            />
                        </Field>

                        <Field label="Alt text">
                            <Input
                                value={form.alt_text}
                                onChange={(event) => patchForm('alt_text', event.target.value)}
                            />
                        </Field>

                        <Field label="Caption">
                            <TextArea
                                value={form.caption}
                                onChange={(event) => patchForm('caption', event.target.value)}
                                className="min-h-[100px]"
                            />
                        </Field>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Category">
                                <Input
                                    value={form.category}
                                    onChange={(event) => patchForm('category', event.target.value)}
                                    placeholder="homepage"
                                />
                            </Field>

                            <Field label="Sort order">
                                <Input
                                    type="number"
                                    value={form.sort_order}
                                    onChange={(event) =>
                                        patchForm('sort_order', Number(event.target.value || 0))
                                    }
                                />
                            </Field>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Field label="Status">
                                <Select
                                    value={form.status}
                                    onChange={(event) =>
                                        patchForm('status', event.target.value as GalleryForm['status'])
                                    }
                                >
                                    <option value="draft">Draft</option>
                                    <option value="published">Published</option>
                                </Select>
                            </Field>

                            <Field label={editingItem ? 'Replace image' : 'Upload image'}>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(event: ChangeEvent<HTMLInputElement>) =>
                                        setSelectedFile(event.target.files?.[0] ?? null)
                                    }
                                />
                            </Field>
                        </div>

                        {editingItem?.image_url ? (
                            <p className="text-xs text-stone-500">
                                Current file: {editingItem.file_path}
                            </p>
                        ) : null}

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400 disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : editingItem ? 'Update item' : 'Create item'}
                            </button>
                            {editingItem ? (
                                <button
                                    type="button"
                                    onClick={beginCreate}
                                    className="rounded-md border border-stone-700 px-4 py-2 text-sm text-stone-100 transition hover:border-stone-500"
                                >
                                    Cancel
                                </button>
                            ) : null}
                        </div>
                    </form>
                </Panel>
            </div>
        </div>
    );
}

function SettingsPage(): JSX.Element {
    const [form, setForm] = useState<SiteSetting>(emptySiteSetting);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        void (async () => {
            try {
                const response = await http.get<{ siteSetting: SiteSetting }>('/api/site-settings');
                setForm(response.data.siteSetting);
            } catch (loadError) {
                setError(errorMessage(loadError, 'Unable to load site settings.'));
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    function patchForm<K extends keyof SiteSetting>(key: K, value: SiteSetting[K]): void {
        setForm((current) => ({ ...current, [key]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const response = await http.put<{ siteSetting: SiteSetting }>('/api/site-settings', form);
            setForm(response.data.siteSetting);
        } catch (submitError) {
            setError(errorMessage(submitError, 'Unable to save site settings.'));
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold text-stone-50">Site settings</h1>
                <p className="mt-2 text-sm text-stone-400">
                    This singleton shapes the client hero section and primary contact block.
                </p>
            </div>

            {error ? (
                <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {error}
                </div>
            ) : null}

            <Panel title="Client shell">
                {loading ? (
                    <p className="text-sm text-stone-400">Loading site settings...</p>
                ) : (
                    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
                        <Field label="Site name">
                            <Input
                                value={form.site_name}
                                onChange={(event) => patchForm('site_name', event.target.value)}
                            />
                        </Field>

                        <Field label="Tagline">
                            <Input
                                value={form.site_tagline ?? ''}
                                onChange={(event) => patchForm('site_tagline', event.target.value)}
                            />
                        </Field>

                        <div className="md:col-span-2">
                            <Field label="Hero title">
                                <Input
                                    value={form.hero_title}
                                    onChange={(event) => patchForm('hero_title', event.target.value)}
                                />
                            </Field>
                        </div>

                        <div className="md:col-span-2">
                            <Field label="Hero body">
                                <TextArea
                                    value={form.hero_body}
                                    onChange={(event) => patchForm('hero_body', event.target.value)}
                                />
                            </Field>
                        </div>

                        <Field label="Contact email">
                            <Input
                                type="email"
                                value={form.contact_email ?? ''}
                                onChange={(event) => patchForm('contact_email', event.target.value)}
                            />
                        </Field>

                        <Field label="Contact phone">
                            <Input
                                value={form.contact_phone ?? ''}
                                onChange={(event) => patchForm('contact_phone', event.target.value)}
                            />
                        </Field>

                        <Field label="CTA label">
                            <Input
                                value={form.cta_label ?? ''}
                                onChange={(event) => patchForm('cta_label', event.target.value)}
                            />
                        </Field>

                        <Field label="CTA URL">
                            <Input
                                value={form.cta_url ?? ''}
                                onChange={(event) => patchForm('cta_url', event.target.value)}
                            />
                        </Field>

                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-stone-950 transition hover:bg-emerald-400 disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : 'Save settings'}
                            </button>
                        </div>
                    </form>
                )}
            </Panel>
        </div>
    );
}

function LoadingPanel({ label }: { label: string }): JSX.Element {
    return (
        <div className="rounded-md border border-stone-800 bg-stone-900 px-4 py-5 text-sm text-stone-400">
            {label}...
        </div>
    );
}

export default function App(): JSX.Element {
    const [booting, setBooting] = useState(true);
    const [user, setUser] = useState<User | null>(null);

    async function refreshSession(): Promise<void> {
        try {
            const response = await http.get<{ user: User }>('/api/me');
            setUser(response.data.user);
        } catch {
            setUser(null);
        }
    }

    useEffect(() => {
        void (async () => {
            await refreshSession();
            setBooting(false);
        })();
    }, []);

    async function handleLogout(): Promise<void> {
        await http.post('/api/logout');
        setUser(null);
    }

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage user={user} booting={booting} onLoggedIn={refreshSession} />} />
                <Route element={<RequireAuth booting={booting} user={user} />}>
                    <Route path="/" element={user ? <Shell user={user} onLogout={handleLogout} /> : null}>
                        <Route index element={<Navigate to="/dashboard" replace />} />
                        <Route path="dashboard" element={<DashboardPage />} />
                        <Route path="content" element={<ContentPage />} />
                        <Route path="gallery" element={<GalleryPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
            </Routes>
        </BrowserRouter>
    );
}
