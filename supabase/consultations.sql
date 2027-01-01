-- REMORA Colossus consultation requests. Run this once in the Supabase project: SQL Editor, New query, paste, Run.
-- The booking form at crti.ca/#colossus starts sending by itself afterwards. Anyone can add a request. Nobody can read them except the project owner,
-- in Table Editor, consultations. Write to the person to confirm the time, then change status to 'confirmed'.
create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  who text not null check (char_length(who) between 1 and 60),
  name text not null check (char_length(name) between 1 and 160),
  org text not null check (char_length(org) between 1 and 160),
  place text not null check (char_length(place) between 1 and 160),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 160),
  phone text check (char_length(phone) <= 160),
  size text check (char_length(size) <= 160),
  day date not null check (day between current_date - 1 and current_date + 200),
  "time" text not null check ("time" in ('Morning','Midday','Afternoon','Evening')),
  zone text check (char_length(zone) <= 60),
  help text check (char_length(help) <= 900),
  status text not null default 'new' check (status in ('new','confirmed','done','declined')),
  created_at timestamptz not null default now()
);
alter table public.consultations enable row level security;
revoke all on public.consultations from anon, authenticated;
grant insert (who, name, org, place, email, phone, size, day, "time", zone, help) on public.consultations to anon, authenticated;
drop policy if exists "anyone can ask" on public.consultations;
create policy "anyone can ask" on public.consultations for insert to anon, authenticated with check (true);
