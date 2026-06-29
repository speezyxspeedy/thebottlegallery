-- ==========================================
-- FINAL DATABASE MIGRATION & QA FIX
-- ==========================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (Tied 1:1 with Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  role text not null default 'customer' check (role in ('super_admin', 'admin', 'manager', 'editor', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ADMINS
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  email text unique not null,
  role text default 'super_admin',
  permissions jsonb default '{}',
  created_at timestamptz default now()
);

insert into public.admins (email, role)
values
  ('gshubh349@gmail.com', 'super_admin'),
  ('ssmishra15197@gmail.com', 'super_admin')
on conflict (email) do update set role = excluded.role;

-- 3. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  size text,
  price numeric not null default 0,
  compare_price numeric not null default 0,
  offer_price numeric not null default 0,
  short_description text,
  description text,
  images text[] not null default '{}',
  tags text[] not null default '{}',
  availability text not null default 'Active',
  featured boolean not null default false,
  festival_collection boolean not null default false,
  best_seller boolean not null default false,
  trending boolean not null default false,
  archived boolean not null default false,
  scheduled_publish_at timestamptz,
  meta_title text,
  meta_description text,
  sku text,
  barcode text,
  stock integer not null default 0,
  low_stock_threshold integer not null default 3,
  visibility text not null default 'Online Store',
  material text,
  dimensions text,
  weight text,
  colors text[] not null default '{}',
  sizes text[] not null default '{}',
  collections text[] not null default '{}',
  related_product_ids text[] not null default '{}',
  product_video_url text,
  product_360_url text,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text,
  parent_id uuid,
  description text,
  banner_url text,
  image_url text,
  meta_title text,
  meta_description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. PRODUCT IMAGES
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 6. ENQUIRIES
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  product_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- 7. CUSTOM ORDERS
create table if not exists public.custom_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  requirements text not null,
  budget text,
  status text not null default 'Pending',
  assigned_to text,
  admin_reply text,
  attachment_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. SETTINGS
drop table if exists public.settings cascade;
create table public.settings (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. COLLECTIONS
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text,
  collection_type text not null default 'Custom Collection',
  description text,
  banner_url text,
  image_url text,
  meta_title text,
  meta_description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 10. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text,
  customer_name text,
  customer_email text,
  customer_phone text,
  total_amount numeric not null default 0,
  status text not null default 'Pending',
  payment_status text not null default 'Pending',
  items jsonb[] not null default '{}',
  notes text,
  timeline jsonb[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. CUSTOMERS
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  full_name text,
  name text,
  email text,
  phone text,
  notes text,
  role text not null default 'customer',
  banned boolean not null default false,
  addresses jsonb[] not null default '{}',
  wishlist jsonb[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid,
  customer_name text,
  customer_email text,
  rating integer not null default 5,
  comment text,
  status text not null default 'Pending',
  reply text,
  featured boolean not null default false,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. MEDIA
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  folder text not null default 'library',
  url text not null,
  mime_type text not null default 'image/jpeg',
  alt_text text,
  size_bytes integer not null default 0,
  used_in text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. HOMEPAGE SECTIONS
create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text,
  subtitle text,
  content jsonb,
  image_url text,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. BANNERS
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  subtitle text,
  image_url text,
  button_label text,
  button_url text,
  placement text not null default 'homepage',
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 16. DISCOUNTS
create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text,
  discount_type text not null default 'percentage',
  value numeric not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 17. TESTIMONIALS
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  quote text not null,
  rating integer not null default 5,
  image_url text,
  is_featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);


-- Insert Default Settings
insert into public.settings (key, value)
values
  ('store_name', '"The Bottle Gallery"'),
  ('whatsapp_number', '""'),
  ('instagram_url', '"https://www.instagram.com/"'),
  ('etsy_shop_url', '""'),
  ('contact_email', '""'),
  ('admin_email', '""')
on conflict (key) do nothing;

-- Insert default categories
insert into public.categories (name, slug)
values
  ('Custom Paintings', 'custom-paintings'),
  ('Handmade Gifts', 'handmade-gifts'),
  ('Name Plates', 'name-plates'),
  ('Home Decor', 'home-decor'),
  ('Personalized Art', 'personalized-art'),
  ('Festive / Occasion Gifts', 'festive-occasion-gifts')
on conflict (name) do nothing;

-- ==========================================
-- RPC FUNCTIONS
-- ==========================================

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
  ) or exists (
    select 1
    from public.profiles
    where id = auth.uid() and role in ('super_admin', 'admin')
  ) or lower(coalesce(auth.jwt() ->> 'email', '')) in ('gshubh349@gmail.com', 'ssmishra15197@gmail.com');
$$;

create or replace function public.check_user_exists(check_email text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where lower(email) = lower(check_email)
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_first_user boolean;
begin
  select not exists (select 1 from public.profiles where role = 'super_admin') into is_first_user;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    case when is_first_user then 'super_admin' else 'customer' end
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.product_images enable row level security;
alter table public.enquiries enable row level security;
alter table public.custom_orders enable row level security;
alter table public.settings enable row level security;
alter table public.collections enable row level security;
alter table public.orders enable row level security;
alter table public.customers enable row level security;
alter table public.reviews enable row level security;
alter table public.media enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.banners enable row level security;
alter table public.discounts enable row level security;
alter table public.testimonials enable row level security;


-- PROFILES & ADMINS
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select to authenticated using (id = auth.uid() or public.is_tbg_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Admins can update roles" on public.profiles;
create policy "Admins can update roles" on public.profiles for update to authenticated using (public.is_tbg_admin());

drop policy if exists "Admins can manage admins" on public.admins;
create policy "Admins can manage admins" on public.admins for all to authenticated using (public.is_tbg_admin());


-- PRODUCTS
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products" on public.products for select to anon, authenticated using (true);
drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products" on public.products for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- CATEGORIES
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories for select to anon, authenticated using (true);
drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories" on public.categories for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- PRODUCT IMAGES
drop policy if exists "Public can read product images" on public.product_images;
create policy "Public can read product images" on public.product_images for select to anon, authenticated using (true);
drop policy if exists "Admins can manage product images" on public.product_images;
create policy "Admins can manage product images" on public.product_images for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- ENQUIRIES
drop policy if exists "Public can insert enquiries" on public.enquiries;
create policy "Public can insert enquiries" on public.enquiries for insert to anon, authenticated with check (true);
drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries" on public.enquiries for select to authenticated using (public.is_tbg_admin());

-- CUSTOM ORDERS
drop policy if exists "Public can insert custom orders" on public.custom_orders;
create policy "Public can insert custom orders" on public.custom_orders for insert to anon, authenticated with check (true);
drop policy if exists "Admins can manage custom orders" on public.custom_orders;
create policy "Admins can manage custom orders" on public.custom_orders for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- SETTINGS
drop policy if exists "Public can read settings" on public.settings;
create policy "Public can read settings" on public.settings for select to anon, authenticated using (true);
drop policy if exists "Admins can manage settings" on public.settings;
create policy "Admins can manage settings" on public.settings for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- COLLECTIONS
drop policy if exists "Public can read collections" on public.collections;
create policy "Public can read collections" on public.collections for select to anon, authenticated using (true);
drop policy if exists "Admins can manage collections" on public.collections;
create policy "Admins can manage collections" on public.collections for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- ORDERS
drop policy if exists "Admins can manage orders" on public.orders;
create policy "Admins can manage orders" on public.orders for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- CUSTOMERS
drop policy if exists "Admins can manage customers" on public.customers;
create policy "Admins can manage customers" on public.customers for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- REVIEWS
drop policy if exists "Public can read reviews" on public.reviews;
create policy "Public can read reviews" on public.reviews for select to anon, authenticated using (true);
drop policy if exists "Public can insert reviews" on public.reviews;
create policy "Public can insert reviews" on public.reviews for insert to anon, authenticated with check (true);
drop policy if exists "Admins can manage reviews" on public.reviews;
create policy "Admins can manage reviews" on public.reviews for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- MEDIA
drop policy if exists "Public can read media" on public.media;
create policy "Public can read media" on public.media for select to anon, authenticated using (true);
drop policy if exists "Admins can manage media" on public.media;
create policy "Admins can manage media" on public.media for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- HOMEPAGE SECTIONS
drop policy if exists "Public can read homepage sections" on public.homepage_sections;
create policy "Public can read homepage sections" on public.homepage_sections for select to anon, authenticated using (true);
drop policy if exists "Admins can manage homepage sections" on public.homepage_sections;
create policy "Admins can manage homepage sections" on public.homepage_sections for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- BANNERS
drop policy if exists "Public can read banners" on public.banners;
create policy "Public can read banners" on public.banners for select to anon, authenticated using (true);
drop policy if exists "Admins can manage banners" on public.banners;
create policy "Admins can manage banners" on public.banners for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- DISCOUNTS
drop policy if exists "Admins can manage discounts" on public.discounts;
create policy "Admins can manage discounts" on public.discounts for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- TESTIMONIALS
drop policy if exists "Public can read testimonials" on public.testimonials;
create policy "Public can read testimonials" on public.testimonials for select to anon, authenticated using (true);
drop policy if exists "Admins can manage testimonials" on public.testimonials;
create policy "Admins can manage testimonials" on public.testimonials for all to authenticated using (public.is_tbg_admin()) with check (public.is_tbg_admin());

-- ==========================================
-- STORAGE & BUCKETS
-- ==========================================
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict (id) do nothing;
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_tbg_admin());
drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_tbg_admin()) with check (bucket_id = 'product-images' and public.is_tbg_admin());
drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_tbg_admin());
