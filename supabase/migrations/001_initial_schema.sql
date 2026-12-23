create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  logo_url text,
  phone text,
  whatsapp text,
  address text,
  maps_url text,
  theme_color text not null default '#0f766e' check (theme_color ~ '^#[0-9A-Fa-f]{6}$'),
  template text not null default 'modern',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_links (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  platform text,
  url text not null check (url ~* '^https?://'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists businesses_owner_id_idx on public.businesses(owner_id);
create index if not exists businesses_slug_idx on public.businesses(slug);
create index if not exists business_links_business_id_idx on public.business_links(business_id);

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.business_links enable row level security;

drop policy if exists "profiles_owner_select" on public.profiles;
create policy "profiles_owner_select" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_owner_update" on public.profiles;
create policy "profiles_owner_update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "businesses_public_read_active" on public.businesses;
create policy "businesses_public_read_active" on public.businesses for select using (is_active = true or auth.uid() = owner_id);
drop policy if exists "businesses_owner_insert" on public.businesses;
create policy "businesses_owner_insert" on public.businesses for insert with check (auth.uid() = owner_id);
drop policy if exists "businesses_owner_update" on public.businesses;
create policy "businesses_owner_update" on public.businesses for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "businesses_owner_delete" on public.businesses;
create policy "businesses_owner_delete" on public.businesses for delete using (auth.uid() = owner_id);

drop policy if exists "links_public_read_active_business" on public.business_links;
create policy "links_public_read_active_business" on public.business_links for select using (
  is_active = true and exists (select 1 from public.businesses b where b.id = business_id and b.is_active = true)
  or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())
);
drop policy if exists "links_owner_insert" on public.business_links;
create policy "links_owner_insert" on public.business_links for insert with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "links_owner_update" on public.business_links;
create policy "links_owner_update" on public.business_links for update using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "links_owner_delete" on public.business_links;
create policy "links_owner_delete" on public.business_links for delete using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'phone')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at before update on public.businesses for each row execute procedure public.set_updated_at();

insert into storage.buckets (id, name, public)
values ('business-assets', 'business-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "business_assets_public_read" on storage.objects;
create policy "business_assets_public_read" on storage.objects
for select using (bucket_id = 'business-assets');

drop policy if exists "business_assets_owner_insert" on storage.objects;
create policy "business_assets_owner_insert" on storage.objects
for insert to authenticated
with check (bucket_id = 'business-assets' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "business_assets_owner_update" on storage.objects;
create policy "business_assets_owner_update" on storage.objects
for update to authenticated
using (bucket_id = 'business-assets' and (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'business-assets' and (storage.foldername(name))[1] = (select auth.uid()::text));

drop policy if exists "business_assets_owner_delete" on storage.objects;
create policy "business_assets_owner_delete" on storage.objects
for delete to authenticated
using (bucket_id = 'business-assets' and (storage.foldername(name))[1] = (select auth.uid()::text));
