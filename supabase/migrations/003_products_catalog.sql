create table if not exists public.business_products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  description text check (description is null or char_length(description) <= 300),
  price numeric(12,2) check (price is null or price >= 0),
  image_url text check (image_url is null or image_url ~* '^https?://'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists business_products_business_id_idx on public.business_products(business_id);
alter table public.business_products enable row level security;

drop policy if exists "products_public_read_active" on public.business_products;
create policy "products_public_read_active" on public.business_products for select using (
  (is_active = true and exists (select 1 from public.businesses b where b.id = business_id and b.is_active = true))
  or exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())
);

drop policy if exists "products_owner_insert" on public.business_products;
create policy "products_owner_insert" on public.business_products for insert with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "products_owner_update" on public.business_products;
create policy "products_owner_update" on public.business_products for update using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid())) with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
drop policy if exists "products_owner_delete" on public.business_products;
create policy "products_owner_delete" on public.business_products for delete using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = auth.uid()));
