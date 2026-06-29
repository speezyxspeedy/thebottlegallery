-- Migration to fix missing columns in existing tables

-- Fix Settings Table
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS "key" text PRIMARY KEY;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS "value" text NOT NULL DEFAULT '';
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT true;
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Fix Product Images Table
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS product_id uuid REFERENCES public.products(id) ON DELETE CASCADE;
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS url text NOT NULL DEFAULT '';
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

-- Create RPC for Auth check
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
