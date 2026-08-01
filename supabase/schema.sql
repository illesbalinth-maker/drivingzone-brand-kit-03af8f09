-- Driving Zone — Supabase schema
-- Run this once in the SQL editor of the new Supabase project.

-- 1. Content ---------------------------------------------------------------
create table if not exists public.site_content (
  id text primary key,
  doc jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

grant select on public.site_content to anon, authenticated;
grant all on public.site_content to service_role;

alter table public.site_content enable row level security;

-- Anyone may read the published website content.
create policy "public read site content"
  on public.site_content for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policies: writes go through the server with the
-- service role key, after the editor's e-mail is verified against ADMIN_EMAILS.

-- 2. Media storage ---------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

create policy "public read media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

create policy "signed-in upload media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

create policy "signed-in update media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media');
