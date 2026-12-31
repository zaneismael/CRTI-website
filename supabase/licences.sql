-- Private storage for professional licences. Run this once in the Supabase project: SQL Editor, New query, paste, Run.
-- The page at crti.ca/#licence opens by itself afterwards. A sender can add, see and delete their own. Only the project owner can see everyone's.
-- To check one: open Table Editor, licences, look the person up on the public register, then change status to 'checked' or 'refused'.
create table if not exists public.licences (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('vet','doctor','lawyer','dive','other')),
  name text not null check (char_length(name) between 1 and 140),
  region text not null check (char_length(region) between 1 and 140),
  regulator text not null check (char_length(regulator) between 1 and 140),
  number text not null check (char_length(number) between 1 and 140),
  expires date,
  path text not null unique check (char_length(path) < 120),
  status text not null default 'waiting' check (status in ('waiting','checked','refused')),
  created_at timestamptz not null default now()
);
alter table public.licences enable row level security;
revoke all on public.licences from anon, authenticated;
-- senders cannot write status, uid or created_at
grant select, delete on public.licences to authenticated;
grant insert (kind, name, region, regulator, number, expires, path) on public.licences to authenticated;
drop policy if exists "own licences: add" on public.licences;
drop policy if exists "own licences: see" on public.licences;
drop policy if exists "own licences: delete" on public.licences;
create policy "own licences: add" on public.licences for insert to authenticated with check (uid = (select auth.uid()) and split_part(path, '/', 1) = (select auth.uid())::text);
create policy "own licences: see" on public.licences for select to authenticated using (uid = (select auth.uid()));
create policy "own licences: delete" on public.licences for delete to authenticated using (uid = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('licences', 'licences', false, 10485760, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "own licence files: add" on storage.objects;
drop policy if exists "own licence files: see" on storage.objects;
drop policy if exists "own licence files: delete" on storage.objects;
create policy "own licence files: add" on storage.objects for insert to authenticated with check (bucket_id = 'licences' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own licence files: see" on storage.objects for select to authenticated using (bucket_id = 'licences' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own licence files: delete" on storage.objects for delete to authenticated using (bucket_id = 'licences' and (storage.foldername(name))[1] = (select auth.uid())::text);
