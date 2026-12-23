-- Production hardening for QR Arabic MVP.
-- Run after 001_initial_schema.sql.

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_description_length') then
    alter table public.businesses add constraint businesses_description_length check (description is null or char_length(description) <= 500);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_phone_length') then
    alter table public.businesses add constraint businesses_phone_length check (phone is null or char_length(phone) <= 30);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_whatsapp_format') then
    alter table public.businesses add constraint businesses_whatsapp_format check (whatsapp is null or whatsapp ~ '^\\d{6,20}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_maps_url_http') then
    alter table public.businesses add constraint businesses_maps_url_http check (maps_url is null or maps_url ~* '^https?://');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_logo_url_http') then
    alter table public.businesses add constraint businesses_logo_url_http check (logo_url is null or logo_url ~* '^https?://');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'business_links_title_length') then
    alter table public.business_links add constraint business_links_title_length check (char_length(title) between 1 and 80);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'business_links_http_url') then
    alter table public.business_links add constraint business_links_http_url check (url ~* '^https?://');
  end if;
end $$;

update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
where id = 'business-assets';
