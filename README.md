# The Bottle Gallery

Premium React + Vite + Tailwind catalog website for a handmade decor brand.

## Local Development

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

Demo admin mode works without Supabase:

```text
Email: admin@thebottlegallery.com
Password: admin123
```

Products added in demo mode are stored in browser `localStorage`.

## Supabase Production Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Create an Auth user for the admin.
4. Insert that user's UUID into `public.admin_users`.
5. Copy `.env.example` to `.env` and replace:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_STORAGE_BUCKET=product-images
VITE_WHATSAPP_NUMBER=
```

The catalog reads products publicly, while add/edit/delete and image uploads are protected by Supabase Auth plus row-level security.

## Deployment

Netlify is ready through `netlify.toml`.

```bash
npm run build
```

Publish the `dist` folder, or connect the repo and set the same environment variables in Netlify.
# thebottlegallery
