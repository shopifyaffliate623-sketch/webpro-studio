-- Run in the Supabase SQL editor. Grant admin access by setting
-- app_metadata.role = 'admin' for the chosen auth user in Supabase.
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  whatsapp text,
  email text,
  business_type text,
  requirements text not null,
  budget text,
  additional_info text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.inquiries add column if not exists handled boolean not null default false;

alter table public.inquiries enable row level security;
drop policy if exists "Anyone can submit an inquiry" on public.inquiries;
create policy "Anyone can submit an inquiry"
  on public.inquiries for insert to anon, authenticated
  with check (true);
drop policy if exists "Admins can read inquiries" on public.inquiries;
create policy "Admins can read inquiries"
  on public.inquiries for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
  on public.inquiries for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
  on public.site_content for select to anon, authenticated using (true);
drop policy if exists "Admins can manage site content" on public.site_content;
create policy "Admins can manage site content"
  on public.site_content for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('webpro-videos', 'webpro-videos', true, 104857600, array['video/mp4', 'video/webm', 'video/ogg'])
on conflict (id) do update set public = true, file_size_limit = 104857600,
  allowed_mime_types = array['video/mp4', 'video/webm', 'video/ogg'];

drop policy if exists "Admins can upload studio videos" on storage.objects;
create policy "Admins can upload studio videos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'webpro-videos' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins can update studio videos" on storage.objects;
create policy "Admins can update studio videos"
  on storage.objects for update to authenticated
  using (bucket_id = 'webpro-videos' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'webpro-videos' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "Admins can delete studio videos" on storage.objects;
create policy "Admins can delete studio videos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'webpro-videos' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
