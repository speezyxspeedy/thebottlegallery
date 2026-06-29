create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null default '',
  role text not null default 'Super Admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.admins (email)
select email from public.admin_emails
on conflict (email) do nothing;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null default '',
  email text not null unique,
  phone text not null default '',
  notes text not null default '',
  role text not null default 'customer',
  banned boolean not null default false,
  addresses jsonb not null default '[]'::jsonb,
  wishlist jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  size text,
  price numeric not null default 0,
  short_description text,
  description text,
  images text[] not null default '{}',
  tags text[] not null default '{}',
  availability text not null default 'Active' check (availability in ('Active', 'Draft', 'Sold Out')),
  featured boolean not null default false,
  festival_collection boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  product_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  requirements text not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  total_amount numeric not null default 0,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value text not null,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists phone text,
  add column if not exists role text not null default 'customer',
  add column if not exists notes text not null default '',
  add column if not exists banned boolean not null default false,
  add column if not exists addresses jsonb not null default '[]'::jsonb,
  add column if not exists wishlist jsonb not null default '[]'::jsonb;

alter table public.products
  add column if not exists slug text,
  add column if not exists compare_price numeric not null default 0,
  add column if not exists offer_price numeric not null default 0,
  add column if not exists best_seller boolean not null default false,
  add column if not exists trending boolean not null default false,
  add column if not exists archived boolean not null default false,
  add column if not exists scheduled_publish_at timestamptz,
  add column if not exists meta_title text not null default '',
  add column if not exists meta_description text not null default '',
  add column if not exists sku text not null default '',
  add column if not exists barcode text not null default '',
  add column if not exists stock integer not null default 0,
  add column if not exists low_stock_threshold integer not null default 3,
  add column if not exists visibility text not null default 'Online Store',
  add column if not exists material text not null default '',
  add column if not exists dimensions text not null default '',
  add column if not exists weight text not null default '',
  add column if not exists colors text[] not null default '{}',
  add column if not exists sizes text[] not null default '{}',
  add column if not exists collections text[] not null default '{}',
  add column if not exists related_product_ids text[] not null default '{}',
  add column if not exists product_video_url text not null default '',
  add column if not exists product_360_url text not null default '',
  add column if not exists view_count integer not null default 0;

update public.products
set slug = regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')
where slug is null or slug = '';

alter table public.products alter column slug set default '';
alter table public.products alter column availability set default 'Draft';
alter table public.products drop constraint if exists products_availability_check;
alter table public.products
  add constraint products_availability_check
  check (availability in ('Active', 'Draft', 'Scheduled', 'Sold Out', 'Archived'));

alter table public.categories
  add column if not exists slug text,
  add column if not exists parent_id uuid references public.categories(id) on delete set null,
  add column if not exists description text not null default '',
  add column if not exists banner_url text not null default '',
  add column if not exists image_url text not null default '',
  add column if not exists meta_title text not null default '',
  add column if not exists meta_description text not null default '',
  add column if not exists sort_order integer not null default 0,
  add column if not exists is_active boolean not null default true;

update public.categories
set slug = regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')
where slug is null or slug = '';

alter table public.product_images
  add column if not exists alt_text text not null default '',
  add column if not exists focal_point text not null default 'center';

alter table public.custom_orders
  add column if not exists customer_phone text not null default '',
  add column if not exists budget text not null default '',
  add column if not exists attachment_urls text[] not null default '{}',
  add column if not exists assigned_to text not null default '',
  add column if not exists admin_reply text not null default '',
  add column if not exists updated_at timestamptz not null default now();

alter table public.orders
  add column if not exists order_number text,
  add column if not exists customer_name text not null default '',
  add column if not exists customer_email text not null default '',
  add column if not exists customer_phone text not null default '',
  add column if not exists payment_status text not null default 'Pending',
  add column if not exists items jsonb not null default '[]'::jsonb,
  add column if not exists notes text not null default '',
  add column if not exists timeline jsonb not null default '[]'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

alter table public.reviews
  add column if not exists customer_name text not null default '',
  add column if not exists customer_email text not null default '',
  add column if not exists status text not null default 'Pending',
  add column if not exists reply text not null default '',
  add column if not exists featured boolean not null default false,
  add column if not exists images text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  collection_type text not null default 'Custom Collection',
  description text not null default '',
  banner_url text not null default '',
  image_url text not null default '',
  meta_title text not null default '',
  meta_description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  folder text not null default 'library',
  url text not null,
  alt_text text not null default '',
  mime_type text not null default '',
  size_bytes integer not null default 0,
  width integer,
  height integer,
  used_in text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  folder text not null default 'library',
  url text not null,
  alt_text text not null default '',
  mime_type text not null default '',
  size_bytes integer not null default 0,
  width integer,
  height integer,
  used_in text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.media (
  id,
  name,
  folder,
  url,
  alt_text,
  mime_type,
  size_bytes,
  width,
  height,
  used_in,
  created_at,
  updated_at
)
select
  id,
  name,
  folder,
  url,
  alt_text,
  mime_type,
  size_bytes,
  width,
  height,
  used_in,
  created_at,
  updated_at
from public.media_assets
on conflict (id) do nothing;

create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null default '',
  subtitle text not null default '',
  content jsonb not null default '{}'::jsonb,
  image_url text not null default '',
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  image_url text not null default '',
  button_label text not null default '',
  button_url text not null default '',
  placement text not null default 'homepage',
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  quote text not null,
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  image_url text not null default '',
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null default '',
  discount_type text not null default 'percentage' check (discount_type in ('percentage', 'fixed')),
  value numeric not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.marketing_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null default 'WhatsApp',
  status text not null default 'Draft',
  content jsonb not null default '{}'::jsonb,
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null default '',
  entity_id text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists products_slug_idx on public.products (slug);
create index if not exists products_category_idx on public.products (category);
create index if not exists categories_parent_idx on public.categories (parent_id);
create index if not exists collections_slug_idx on public.collections (slug);
create index if not exists media_assets_folder_idx on public.media_assets (folder);
create index if not exists media_folder_idx on public.media (folder);
create index if not exists banners_placement_idx on public.banners (placement);
create index if not exists customers_email_idx on public.customers (email);

create or replace function public.is_tbg_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    updated_at = now();

  insert into public.customers (user_id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (email) do update
  set
    user_id = excluded.user_id,
    full_name = excluded.full_name,
    updated_at = now();

  return new;
end;
$$;

create or replace function public.check_user_exists(check_email text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from auth.users
    where lower(email) = lower(check_email)
  );
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.admin_emails enable row level security;
alter table public.admins enable row level security;
alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.product_images enable row level security;
alter table public.enquiries enable row level security;
alter table public.custom_orders enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;
alter table public.collections enable row level security;
alter table public.media_assets enable row level security;
alter table public.media enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.banners enable row level security;
alter table public.testimonials enable row level security;
alter table public.discounts enable row level security;
alter table public.marketing_campaigns enable row level security;
alter table public.admin_roles enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "Admins can read profiles" on public.profiles;
create policy "Admins can read profiles"
on public.profiles for select
to authenticated
using (public.is_tbg_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Admins can manage profiles" on public.profiles;
create policy "Admins can manage profiles"
on public.profiles for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Admin Emails
drop policy if exists "Admins can read admin emails" on public.admin_emails;
create policy "Admins can read admin emails"
on public.admin_emails for select
to authenticated
using (public.is_tbg_admin());

-- Admins
drop policy if exists "Admins can read admins" on public.admins;
create policy "Admins can read admins"
on public.admins for select
to authenticated
using (public.is_tbg_admin());

drop policy if exists "Admins can manage admins" on public.admins;
create policy "Admins can manage admins"
on public.admins for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Customers
drop policy if exists "Users can read own customer record" on public.customers;
create policy "Users can read own customer record"
on public.customers for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Users can update own customer record" on public.customers;
create policy "Users can update own customer record"
on public.customers for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Admins can manage customers" on public.customers;
create policy "Admins can manage customers"
on public.customers for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Products
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
on public.products for select
to anon, authenticated
using (
  availability = 'Active'
  and archived = false
  and visibility = 'Online Store'
);

drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
on public.products for select
to authenticated
using (public.is_tbg_admin());

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
on public.products for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Categories
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Admins can read all categories" on public.categories;
create policy "Admins can read all categories"
on public.categories for select
to authenticated
using (public.is_tbg_admin());

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
on public.categories for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Product Images
drop policy if exists "Public can read product images" on public.product_images;
create policy "Public can read product images"
on public.product_images for select
to anon, authenticated
using (true);

drop policy if exists "Admins can manage product images" on public.product_images;
create policy "Admins can manage product images"
on public.product_images for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Enquiries
drop policy if exists "Public can insert enquiries" on public.enquiries;
create policy "Public can insert enquiries"
on public.enquiries for insert
to anon, authenticated
with check (true);

drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries"
on public.enquiries for select
to authenticated
using (public.is_tbg_admin());

-- Custom Orders
drop policy if exists "Public can insert custom orders" on public.custom_orders;
create policy "Public can insert custom orders"
on public.custom_orders for insert
to anon, authenticated
with check (true);

drop policy if exists "Admins can manage custom orders" on public.custom_orders;
create policy "Admins can manage custom orders"
on public.custom_orders for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Orders
drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders"
on public.orders for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "Admins can manage orders" on public.orders;
create policy "Admins can manage orders"
on public.orders for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Reviews
drop policy if exists "Public can read reviews" on public.reviews;
create policy "Public can read reviews"
on public.reviews for select
to anon, authenticated
using (status = 'Approved');

drop policy if exists "Admins can read all reviews" on public.reviews;
create policy "Admins can read all reviews"
on public.reviews for select
to authenticated
using (public.is_tbg_admin());

drop policy if exists "Users can insert own reviews" on public.reviews;
create policy "Users can insert own reviews"
on public.reviews for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "Users can update own reviews" on public.reviews;
create policy "Users can update own reviews"
on public.reviews for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Admins can manage reviews" on public.reviews;
create policy "Admins can manage reviews"
on public.reviews for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Settings
drop policy if exists "Public can read public settings" on public.settings;
create policy "Public can read public settings"
on public.settings for select
to anon, authenticated
using (is_public = true);

drop policy if exists "Admins can manage settings" on public.settings;
create policy "Admins can manage settings"
on public.settings for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Collections
drop policy if exists "Public can read active collections" on public.collections;
create policy "Public can read active collections"
on public.collections for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Admins can manage collections" on public.collections;
create policy "Admins can manage collections"
on public.collections for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Media Assets
drop policy if exists "Public can read media assets" on public.media_assets;
create policy "Public can read media assets"
on public.media_assets for select
to anon, authenticated
using (true);

drop policy if exists "Admins can manage media assets" on public.media_assets;
create policy "Admins can manage media assets"
on public.media_assets for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Media
drop policy if exists "Public can read media" on public.media;
create policy "Public can read media"
on public.media for select
to anon, authenticated
using (true);

drop policy if exists "Admins can manage media" on public.media;
create policy "Admins can manage media"
on public.media for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Homepage Sections
drop policy if exists "Public can read enabled homepage sections" on public.homepage_sections;
create policy "Public can read enabled homepage sections"
on public.homepage_sections for select
to anon, authenticated
using (is_enabled = true);

drop policy if exists "Admins can manage homepage sections" on public.homepage_sections;
create policy "Admins can manage homepage sections"
on public.homepage_sections for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Banners
drop policy if exists "Public can read active banners" on public.banners;
create policy "Public can read active banners"
on public.banners for select
to anon, authenticated
using (
  is_active = true
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at >= now())
);

drop policy if exists "Admins can manage banners" on public.banners;
create policy "Admins can manage banners"
on public.banners for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Testimonials
drop policy if exists "Public can read featured testimonials" on public.testimonials;
create policy "Public can read featured testimonials"
on public.testimonials for select
to anon, authenticated
using (is_featured = true);

drop policy if exists "Admins can manage testimonials" on public.testimonials;
create policy "Admins can manage testimonials"
on public.testimonials for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Discounts
drop policy if exists "Public can read active discounts" on public.discounts;
create policy "Public can read active discounts"
on public.discounts for select
to anon, authenticated
using (
  is_active = true
  and (starts_at is null or starts_at <= now())
  and (ends_at is null or ends_at >= now())
);

drop policy if exists "Admins can manage discounts" on public.discounts;
create policy "Admins can manage discounts"
on public.discounts for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Marketing Campaigns
drop policy if exists "Admins can manage marketing campaigns" on public.marketing_campaigns;
create policy "Admins can manage marketing campaigns"
on public.marketing_campaigns for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Admin Roles
drop policy if exists "Admins can manage admin roles" on public.admin_roles;
create policy "Admins can manage admin roles"
on public.admin_roles for all
to authenticated
using (public.is_tbg_admin())
with check (public.is_tbg_admin());

-- Audit Logs
drop policy if exists "Admins can read audit logs" on public.audit_logs;
create policy "Admins can read audit logs"
on public.audit_logs for select
to authenticated
using (public.is_tbg_admin());


insert into public.categories (name)
values
  ('Custom Paintings'),
  ('Handmade Gifts'),
  ('Name Plates'),
  ('Home Decor'),
  ('Personalized Art'),
  ('Festive / Occasion Gifts')
on conflict (name) do nothing;

update public.categories
set slug = regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')
where slug is null or slug = '';

insert into public.collections (name, slug, collection_type, sort_order)
values
  ('Rath Yatra', 'rath-yatra', 'Festival', 10),
  ('Diwali', 'diwali', 'Festival', 20),
  ('Navratri', 'navratri', 'Festival', 30),
  ('Raksha Bandhan', 'raksha-bandhan', 'Festival', 40),
  ('Wedding Gifts', 'wedding-gifts', 'Festival', 50),
  ('Home Decor', 'home-decor', 'Custom Collection', 60),
  ('Mandala', 'mandala', 'Custom Collection', 70),
  ('Lippan Art', 'lippan-art', 'Custom Collection', 80),
  ('Wall Plates', 'wall-plates', 'Custom Collection', 90),
  ('Wall Frames', 'wall-frames', 'Custom Collection', 100)
on conflict (slug) do nothing;

insert into public.admin_roles (name, permissions)
values
  ('Super Admin', '["*"]'::jsonb),
  ('Manager', '["dashboard.read","products.manage","orders.manage","customers.manage"]'::jsonb),
  ('Editor', '["products.manage","content.manage","media.manage"]'::jsonb),
  ('Viewer', '["dashboard.read"]'::jsonb)
on conflict (name) do nothing;

insert into public.homepage_sections (section_key, title, subtitle, sort_order)
values
  ('hero', 'Hero Banner', 'Hero text, buttons and banner content', 10),
  ('featured-products', 'Featured Products', 'Products selected from the catalog', 20),
  ('categories', 'Categories', 'Shop categories and artwork types', 30),
  ('collections', 'Collections', 'Festival and custom collections', 40),
  ('testimonials', 'Testimonials', 'Customer reviews and trust builders', 50),
  ('instagram-feed', 'Instagram Feed', 'Social proof content', 60),
  ('videos', 'Videos', 'Product videos and reels', 70),
  ('about', 'About Section', 'Brand story content', 80),
  ('faq', 'FAQ', 'Frequently asked questions', 90)
on conflict (section_key) do nothing;

insert into public.settings (key, value, is_public)
values
  ('store_name', 'The Bottle Gallery', true),
  ('hero_kicker', 'Handmade art, custom creations & thoughtful gifts', true),
  ('hero_title', 'TBG', true),
  ('hero_subtitle', 'Handmade Art, Custom Creations & Thoughtful Gifts', true),
  ('hero_copy', 'Explore handcrafted products and personalized pieces made with creativity, care, and detail.', true),
  ('hero_background_image', '/assets/hero-bottle-gallery.png', true),
  ('hero_primary_label', 'Shop on Etsy', true),
  ('hero_secondary_label', 'Custom Order', true),
  ('footer_text', 'Handmade art, custom creations, personalized gifts, name plates, and warm decor pieces.', true),
  ('currency', 'INR', true),
  ('theme_mode', 'system', true),
  ('theme_primary_color', '#0f0c0a', true),
  ('theme_accent_color', '#d5b56f', true),
  ('theme_background_color', '#fbf5ea', true),
  ('theme_text_color', '#211814', true)
on conflict (key) do nothing;

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and public.is_tbg_admin()
);

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_tbg_admin()
)
with check (
  bucket_id = 'product-images'
  and public.is_tbg_admin()
);

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_tbg_admin()
);
