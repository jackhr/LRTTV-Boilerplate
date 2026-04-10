# Boilerplate Monorepo

This repository is a reusable starting point for a split deployment with:

- `admin`: Laravel 10 + React + TypeScript + Tailwind + Vite
- `client`: Laravel 10 + React + TypeScript + Tailwind + Vite
- `gallery`: shared media folder symlinked into both public directories

## Structure

```text
.
├── admin
├── client
└── gallery
```

## How it works

- `admin` owns the database schema and seeds the initial admin user plus generic content.
- `client` is read-only. It consumes the same database and the same shared gallery.
- Both apps default to a shared local sqlite file at the repo root: `database.sqlite`.
- Both apps expose `public/gallery` as a symlink to `../../gallery`.

## Local setup

1. Install backend dependencies:
   - `cd admin && composer install`
   - `cd client && composer install`
2. Install frontend dependencies:
   - `cd admin && npm install`
   - `cd client && npm install`
3. Create the shared sqlite database:
   - `touch database.sqlite`
4. Create the shared gallery symlinks:
   - `cd admin && ln -snf ../../gallery public/gallery`
   - `cd client && ln -snf ../../gallery public/gallery`
5. Run the admin migrations and seeders:
   - `cd admin && php artisan migrate --seed`
6. Start the apps on separate ports:
   - `cd admin && php artisan serve --port=8001`
   - `cd client && php artisan serve --port=8000`
   - `cd admin && npm run dev -- --port 5173`
   - `cd client && npm run dev -- --port 5174`

Default admin credentials:

- Email: `admin@example.com`
- Password: `password`

## Production notes

- Node is pinned to v16 via each app's `.nvmrc` and `package.json` engines field.
- The deploy scripts are intentionally defensive about Composer. They first try to execute the configured Composer binary directly, then fall back to `php composer-path` if the server's Composer install behaves that way.
- `admin/deploy-production.sh` owns migrations.
- `client/deploy-production.sh` never runs migrations.

## Shared hosting

Point your document roots at:

- `admin/public`
- `client/public`

Keep the repo root one level above them so both apps can reach:

- `../database.sqlite` for local sqlite use
- `../gallery` for shared uploads
