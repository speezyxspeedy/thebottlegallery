# TBG Website

React + Vite + Tailwind storefront for TBG with Supabase Authentication, protected user dashboard, and admin product management.

## What is built

- Public landing/storefront pages.
- Supabase sign up, sign in, forgot password, reset password, and logout.
- Persistent login after refresh through Supabase session storage.
- Protected `/dashboard` route for signed-in users.
- Protected `/admin` route for the configured admin email only.
- Admin panel for adding, editing, deleting products, managing categories, and uploading product images.
- `/thank-you` page for future ad/lead tracking.

## Local development

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Build settings

- Framework: React/Vite
- Build command: `npm run build`
- Publish directory: `dist`
- Render blueprint: `render.yaml`

## Environment values

Local Vite reads `.env`. The file is ignored by git, so secrets or project-specific values stay local.

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_SUPABASE_STORAGE_BUCKET=product-images
VITE_ADMIN_EMAIL=
VITE_WHATSAPP_NUMBER=
VITE_ETSY_SHOP_URL=
VITE_INSTAGRAM_URL=
VITE_CONTACT_EMAIL=
```

Use the WhatsApp number in international format without `+`, spaces, or dashes.

## Supabase setup

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Add the real admin email in SQL Editor:

```sql
insert into public.admin_emails (email)
values ('admin@example.com')
on conflict do nothing;
```

4. Put the same email in `.env` as `VITE_ADMIN_EMAIL`.
5. In Supabase Auth settings, add your local and deployed URLs as allowed redirect URLs:
   - `http://127.0.0.1:5173`
   - `http://localhost:5173`
   - your Render URL
   - your custom domain after DNS is connected

## Pages and URLs

- `/`
- `/products`
- `/products/custom-paintings`
- `/products/handmade-gifts`
- `/products/name-plates`
- `/products/home-decor`
- `/products/personalized-art`
- `/products/festive-occasion-gifts`
- `/custom-orders`
- `/about`
- `/contact`
- `/signin`
- `/signup`
- `/forgot-password`
- `/reset-password`
- `/dashboard`
- `/admin`
- `/thank-you`

## Where to update content

- Product categories and featured storefront cards: `src/data/siteContent.js`
- Supabase/Auth configuration: `.env` locally and Render environment variables
- Admin database/storage/RLS setup: `supabase/schema.sql`
- Hero and brand image: `public/assets/hero-bottle-gallery.png`
- Meta title/description and tracking script placeholders: `index.html`
- Click/lead tracking placeholder function: `src/lib/utils.js`

## Auth file map

- Auth context: `src/context/AuthContext.jsx`
- Hook: `src/hooks/useAuth.js`
- Protected route: `src/components/auth/ProtectedRoute.jsx`
- Sign up: `src/auth/SignUpPage.jsx`
- Sign in: `src/auth/SignInPage.jsx`
- Forgot password: `src/auth/ForgotPasswordPage.jsx`
- Reset password: `src/auth/ResetPasswordPage.jsx`
- User dashboard: `src/pages/DashboardPage.jsx`
- Admin page wrapper: `src/pages/AdminPage.jsx`

## GitHub

Current local remote:

```text
https://github.com/speezyxspeedy/thebottlegallery.git
```

If you want the repo name to be exactly `tbg-website`, create or rename the GitHub repo first, then update the local `origin` remote.

## Render deployment steps

1. Push this code to GitHub.
2. Open Render and choose **New +** -> **Static Site**.
3. Connect the GitHub repo.
4. Set:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Add environment variables from `.env.example`.
6. Deploy.
7. Add a rewrite rule if not using `render.yaml`:
   - Source: `/*`
   - Destination: `/index.html`
   - Action: Rewrite
8. Render will give a temporary URL such as `https://tbg-website.onrender.com`.

## GoDaddy domain connection

Do this only after the Render temporary URL is working.

Expected DNS records:

- `A` record: `@` -> `216.24.57.1`
- `CNAME` record: `www` -> your Render hostname, for example `tbg-website.onrender.com`

Confirm before changing DNS so the exact Render hostname can be used.

## Tracking placeholders

Tracking scripts can be added later for:

- Meta Pixel
- Google Analytics
- Google Tag Manager

Prepared event names in the code:

- `PageView`
- `ViewContent`
- `Lead`
- `WhatsApp Click`
- `Etsy Shop Click`
- `Custom Order Click`

Future Shopify purchase tracking should be added in Shopify when checkout is active.
