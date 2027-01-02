-- Everything crti.ca needs in Supabase, in one file. SQL Editor, New query, paste all of it, Run. It is safe to run again.
-- Made by scripts/setup-sql.mjs from licences.sql, consultations.sql and citadel.sql. Change those, not this.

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

-- The Citadel, the working network. It needs licences.sql first. To set up everything in one go, run setup.sql instead.
-- Anyone signed in can look through every niche. A profile is needed only to post or connect. A post can be anonymous.
-- Joining is free. Connecting with someone is not: a connection opens after the other person says yes and the payment clears.
-- The price is set here when someone asks. A person you chose yourself: 5 dollars, or 10 for a checked professional (citadel_price).
-- A match the AI found: 20 to 50 dollars, by its confidence (supabase/functions/crti/match.js). Paying then opens the connection by itself.
-- YOUR PART, in Table Editor:
--   citadel_links   nothing, once Stripe is connected. Until then you can write a Stripe payment link (pay_url), and change status to 'open' once it is paid.
--   citadel_payments every payment that came in. 'refund' means it could not open a connection and the money was sent back.
--   citadel_records review = 'held' means the AI moderator stopped a post. review_note says why. Set review to 'ok' to let it show.
--   citadel_sources your own sources for a niche. Add a row: niches {fish,coral}, a title, who wrote it, the link, and one or two plain sentences in say.
--   citadel_reports read these often. To take something down, set hidden to true on that row in citadel_records or citadel_members.
--   citadel_records a doctor's case arrives with waiting = true, and nobody else can see it. Read it. If nothing in it could point to a patient, set waiting to false.
--   licences        change status to 'checked' after you look the person up on the public register. Their mark then shows by itself.
create table if not exists public.citadel_members (
  uid uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null unique default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  niche text not null check (niche ~ '^[a-z0-9]{2,12}$'),
  place text not null check (char_length(btrim(place)) between 2 and 80),
  about text not null default '' check (char_length(about) <= 400),
  listed boolean not null default true,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.citadel_records (
  id uuid primary key default gen_random_uuid(),
  uid uuid not null default auth.uid() references public.citadel_members (uid) on delete cascade,
  niche text not null check (niche ~ '^[a-z0-9]{2,12}$'),
  kind text not null check (kind in ('question','finding','case')),
  title text not null check (char_length(btrim(title)) between 6 and 120),
  body text not null check (char_length(btrim(body)) between 20 and 4000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.citadel_records add column if not exists anon boolean not null default false;
alter table public.citadel_records add column if not exists deid boolean not null default false;
alter table public.citadel_records add column if not exists consent boolean not null default false;
alter table public.citadel_records add column if not exists waiting boolean not null default false;
-- 'patient' is a doctor's case about a person. It must be de-identified, and the patient must have agreed
alter table public.citadel_records drop constraint if exists citadel_records_kind_check;
alter table public.citadel_records add constraint citadel_records_kind_check check (kind in ('question','finding','case','patient'));
alter table public.citadel_records drop constraint if exists citadel_records_patient;
alter table public.citadel_records add constraint citadel_records_patient check (kind <> 'patient' or (deid and consent));
create index if not exists citadel_records_niche on public.citadel_records (niche, created_at desc);
create table if not exists public.citadel_links (
  id uuid primary key default gen_random_uuid(),
  asker uuid not null references public.citadel_members (uid) on delete cascade,
  asked uuid not null references public.citadel_members (uid) on delete cascade,
  record uuid references public.citadel_records (id) on delete set null,
  note text not null check (char_length(btrim(note)) between 10 and 500),
  status text not null default 'asked' check (status in ('asked','accepted','declined','open','closed')),
  price numeric(8,2) check (price > 0),
  pay_url text check (pay_url ~ '^https://buy\.stripe\.com/[A-Za-z0-9_]+$'),
  created_at timestamptz not null default now(),
  check (asker <> asked)
);
-- one request or connection for each pair. A request to an anonymous post is counted by the post instead, so a refusal never tells the asker who wrote it
alter table public.citadel_links add column if not exists secret boolean not null default false;
drop index if exists public.citadel_links_once;
create unique index citadel_links_once on public.citadel_links (least(asker, asked), greatest(asker, asked)) where status in ('asked','accepted','open') and not secret;
create unique index if not exists citadel_links_secret on public.citadel_links (asker, record) where status in ('asked','accepted','open') and secret;
-- how people can reach you, shown only to someone you are connected with
alter table public.citadel_members add column if not exists contact text not null default '';
alter table public.citadel_members drop constraint if exists citadel_members_contact;
alter table public.citadel_members add constraint citadel_members_contact check (char_length(contact) <= 120);
-- a member can have up to six niches. niche is the first one
alter table public.citadel_members add column if not exists niches text[] not null default '{}';
alter table public.citadel_members drop constraint if exists citadel_members_niches;
alter table public.citadel_members add constraint citadel_members_niches check (cardinality(niches) <= 6 and array_position(niches, null) is null and array_to_string(niches, ',') ~ '^([a-z0-9]{2,12}(,[a-z0-9]{2,12})*)?$');
-- who a post speaks as. 'individual' unless the person has that licence, checked, at this moment
alter table public.citadel_records add column if not exists role text not null default 'individual';
alter table public.citadel_records drop constraint if exists citadel_records_role;
alter table public.citadel_records add constraint citadel_records_role check (role in ('individual','vet','doctor','lawyer','dive','other'));
-- what the AI moderator said: 'new' waits for it, 'ok' shows, 'held' stays hidden until the writer changes it or CRTI sets it to 'ok'
alter table public.citadel_records add column if not exists review text not null default 'ok';
alter table public.citadel_records drop constraint if exists citadel_records_review;
alter table public.citadel_records add constraint citadel_records_review check (review in ('new','ok','held'));
alter table public.citadel_records add column if not exists review_note text not null default '';
alter table public.citadel_records add column if not exists tries int not null default 0;
-- where a record came from: typed by a person, or sent by a device. Only the server can write 'device'
alter table public.citadel_records add column if not exists origin text not null default 'typed';
alter table public.citadel_records drop constraint if exists citadel_records_origin;
alter table public.citadel_records add constraint citadel_records_origin check (origin in ('typed','device'));
-- sources CRTI adds itself, kept apart from the public library (sources.js) and from what members write. Add rows in Table Editor. niches looks like {fish,coral}
create table if not exists public.citadel_sources (
  id uuid primary key default gen_random_uuid(),
  niches text[] not null check (cardinality(niches) between 1 and 20),
  kind text not null default 'Source' check (char_length(kind) <= 30),
  title text not null check (char_length(title) between 3 and 300),
  by text not null default '' check (char_length(by) <= 300),
  year int check (year between 1600 and 2100),
  place text not null default '' check (char_length(place) <= 200),
  url text not null default '' check (url = '' or url ~ '^https://'),
  lic text not null default '' check (char_length(lic) <= 80),
  say text not null check (char_length(say) between 10 and 600),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.citadel_sources enable row level security;
drop policy if exists "sources: read" on public.citadel_sources;
create policy "sources: read" on public.citadel_sources for select to anon, authenticated using (not hidden);
-- one switch. It turns on by itself the first time the AI moderator answers, and from then on no post shows before it has been read
create table if not exists public.citadel_rules (id int primary key default 1 check (id = 1), ai boolean not null default false);
insert into public.citadel_rules (id) values (1) on conflict do nothing;
-- what the AI found for one record. Only the server writes here
create table if not exists public.citadel_matches (
  source uuid not null references public.citadel_records (id) on delete cascade,
  record uuid not null references public.citadel_records (id) on delete cascade,
  uid uuid not null references public.citadel_members (uid) on delete cascade,
  sure int not null check (sure between 0 and 100),
  price numeric(8,2) not null check (price between 5 and 50),
  why text not null default '',
  created_at timestamptz not null default now(),
  primary key (source, record)
);
create table if not exists public.citadel_runs (
  id bigint generated always as identity primary key,
  uid uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.citadel_payments (
  session text primary key,
  link uuid references public.citadel_links (id) on delete set null,
  cents int not null,
  result text not null check (result in ('open','refund')),
  created_at timestamptz not null default now()
);
create table if not exists public.citadel_messages (
  id bigint generated always as identity primary key,
  link uuid not null references public.citadel_links (id) on delete cascade,
  uid uuid not null default auth.uid() references public.citadel_members (uid) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table if not exists public.citadel_reports (
  id bigint generated always as identity primary key,
  uid uuid default auth.uid() references auth.users (id) on delete set null,
  what text not null check (what in ('member','record','link')),
  target uuid not null,
  why text not null check (char_length(btrim(why)) between 5 and 500),
  created_at timestamptz not null default now()
);

-- helpers. They answer only about the person who is signed in
create or replace function public.citadel_in() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.citadel_members m where m.uid = (select auth.uid()) and not m.hidden) $$;
-- anyone signed in, unless CRTI has hidden their profile
create or replace function public.citadel_reader() returns boolean language sql stable security definer set search_path = '' as
$$ select (select auth.uid()) is not null and not exists (select 1 from public.citadel_members m where m.uid = (select auth.uid()) and m.hidden) $$;
create or replace function public.citadel_licence(k text) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.licences l where l.uid = (select auth.uid()) and l.kind = k and l.status = 'checked' and (l.expires is null or l.expires >= current_date)) $$;
create or replace function public.citadel_open(l uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.citadel_links x where x.id = l and x.status = 'open' and (select auth.uid()) in (x.asker, x.asked)) $$;

-- refuses what could point to a person. It cannot catch everything, so a doctor's case also waits for a person to read it
create or replace function public.citadel_clean() returns trigger language plpgsql security definer set search_path = '' as $$
declare t text := new.title || ' ' || new.body;
begin
  if t ~* '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' or t ~ '(\+?[0-9][ ().-]{0,2}){10,}' then raise exception 'identifier'; end if;
  -- a case is always written by the checked professional it belongs to
  if new.kind = 'case' then new.role := 'vet'; elsif new.kind = 'patient' then new.role := 'doctor'; end if;
  if new.role <> 'individual' and not public.citadel_licence(new.role) then raise exception 'unverified'; end if;
  -- and nobody can say they are one in an ordinary post
  if new.role = 'individual' and (t ~* '\m(i am|i''m|im) an? ([a-z-]+ )?([a-z-]+ )?(doctor|physician|surgeon|veterinarian|vet|lawyer|attorney|barrister)\M' or t ~* '\m(as an? ([a-z-]+ )?(doctor|physician|surgeon|veterinarian|vet|lawyer|attorney),? i)\M') then raise exception 'claims'; end if;
  new.review := case when (select x.ai from public.citadel_rules x where x.id = 1) then 'new' else 'ok' end;
  if new.kind = 'patient' then
    if t ~ '\m(Mr|Mrs|Ms|Miss|Dr|Prof)\.? [A-Z]' or t ~ '\m([Nn]amed|[Cc]alled) [A-Z]' or t ~* '\mname(:| is)' or t ~* '\m(lives (at|in|on)|born on|date of birth|dob|health card|ohip|mrn|chart (no|number))\M'
      or t ~ '\m[0-9]{1,4}[/.-][0-9]{1,2}[/.-][0-9]{1,4}\M' or t ~* '\m(january|february|march|april|may|june|july|august|september|october|november|december) [0-9]{1,2}\M' or t ~* '\m[0-9]{1,2}(st|nd|rd|th)? (january|february|march|april|june|july|august|september|october|november|december)\M'
      or t ~* '\m[a-z][0-9][a-z] ?[0-9][a-z][0-9]\M' then raise exception 'identifier'; end if;
    new.waiting := true;
  end if;
  return new;
end $$;
drop trigger if exists citadel_clean on public.citadel_records;
create trigger citadel_clean before insert on public.citadel_records for each row execute function public.citadel_clean();

-- a daily limit, so that one person cannot flood the network
create or replace function public.citadel_limit() returns trigger language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if tg_table_name = 'citadel_records' then select count(*) into n from public.citadel_records r where r.uid = new.uid and r.created_at > now() - interval '1 day'; if n >= 10 then raise exception 'limit'; end if;
  elsif tg_table_name = 'citadel_messages' then select count(*) into n from public.citadel_messages r where r.uid = new.uid and r.created_at > now() - interval '1 day'; if n >= 200 then raise exception 'limit'; end if;
  else select count(*) into n from public.citadel_reports r where r.uid = new.uid and r.created_at > now() - interval '1 day'; if n >= 20 then raise exception 'limit'; end if;
  end if;
  return new;
end $$;
drop trigger if exists citadel_limit on public.citadel_records;
drop trigger if exists citadel_limit on public.citadel_messages;
drop trigger if exists citadel_limit on public.citadel_reports;
create trigger citadel_limit before insert on public.citadel_records for each row execute function public.citadel_limit();
create trigger citadel_limit before insert on public.citadel_messages for each row execute function public.citadel_limit();
create trigger citadel_limit before insert on public.citadel_reports for each row execute function public.citadel_limit();

-- what members can read. Account numbers, emails and licence papers are never in these lists
drop view if exists public.citadel_people, public.citadel_board, public.citadel_mine;
-- what it costs to connect with someone you chose yourself
create or replace function public.citadel_price(who uuid) returns numeric language sql stable security definer set search_path = '' as
$$ select case when exists (select 1 from public.licences l where l.uid = who and l.status = 'checked' and (l.expires is null or l.expires >= current_date)) then 10 else 5 end::numeric $$;
create or replace view public.citadel_people with (security_barrier = true) as
  select m.id, m.name, m.niche, m.place, m.about, m.created_at, m.uid = (select auth.uid()) as me,
    (select l.kind from public.licences l where l.uid = m.uid and l.status = 'checked' and (l.expires is null or l.expires >= current_date) order by l.created_at desc limit 1) as licence,
    case when exists (select 1 from public.licences l where l.uid = m.uid and l.status = 'checked' and (l.expires is null or l.expires >= current_date)) then 10 else 5 end as price,
    case when cardinality(m.niches) > 0 then m.niches else array[m.niche] end as niches
  from public.citadel_members m where (select public.citadel_reader()) and not m.hidden and (m.listed or m.uid = (select auth.uid()));
create or replace view public.citadel_board with (security_barrier = true) as
  select r.id, r.niche, r.kind, r.title, r.body, r.created_at, r.uid = (select auth.uid()) as mine, r.anon, r.waiting, case when not r.anon then m.id end as member, case when not r.anon then m.name end as name, case when not r.anon then m.place end as place,
    -- a checked mark shows only on what was posted as that professional, so an ordinary post never gives the writer away
    x.licence, case when x.licence is null then 'individual' else r.role end as role, case when x.licence is null then 5 else 10 end as price, r.review, case when r.uid = (select auth.uid()) then r.review_note else '' end as review_note, r.origin
  from public.citadel_records r join public.citadel_members m on m.uid = r.uid
  left join lateral (select l.kind as licence from public.licences l where l.uid = r.uid and l.kind = r.role and l.status = 'checked' and (l.expires is null or l.expires >= current_date) limit 1) x on true
  where (select public.citadel_reader()) and not r.hidden and not m.hidden and ((not r.waiting and r.review = 'ok') or r.uid = (select auth.uid()));
create or replace view public.citadel_mine with (security_barrier = true) as
  select x.id, x.status, x.note, x.price, x.created_at, x.asker = (select auth.uid()) as i_asked, case when x.asker = (select auth.uid()) then x.pay_url end as pay_url,
    case when x.hide then null else o.id end as member, case when x.hide then null else o.name end as name, o.niche, case when x.hide then null else o.place end as place, r.title as about, case when x.status = 'open' then o.contact end as contact
  from (select l.*, l.asker = (select auth.uid()) and l.status <> 'open' and l.secret as hide from public.citadel_links l) x join public.citadel_members o on o.uid = case when x.asker = (select auth.uid()) then x.asked else x.asker end left join public.citadel_records r on r.id = x.record
  where (select auth.uid()) in (x.asker, x.asked);
create or replace view public.citadel_talk with (security_barrier = true) as
  select g.id, g.link, g.body, g.created_at, g.uid = (select auth.uid()) as mine from public.citadel_messages g where public.citadel_open(g.link);

-- asking to connect, and answering
create or replace function public.citadel_ask(member uuid, note text, record uuid default null) returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); other uuid; made uuid; cost numeric;
begin
  if me is null or not public.citadel_in() then raise exception 'join first'; end if;
  -- someone who posted without a name is found through the post, and stays unnamed until the connection opens
  if member is null then select r.uid into other from public.citadel_records r join public.citadel_members m on m.uid = r.uid where r.id = citadel_ask.record and not r.hidden and not r.waiting and r.review = 'ok' and not m.hidden;
  else select m.uid into other from public.citadel_members m where m.id = member and not m.hidden and (m.listed or exists (select 1 from public.citadel_records r where r.uid = m.uid and not r.hidden and not r.anon and not r.waiting and r.review = 'ok')); end if;
  if other is null or other = me then raise exception 'not found'; end if;
  if (select count(*) from public.citadel_links x where x.asker = me and x.created_at > now() - interval '1 day') >= 10 then raise exception 'limit'; end if;
  if exists (select 1 from public.citadel_links x where x.asker = me and x.status in ('declined','closed') and x.secret = (member is null) and case when member is null then x.record = citadel_ask.record else x.asked = other end and x.created_at > now() - interval '30 days') then raise exception 'declined'; end if;
  -- the price shown before asking is the price kept: the AI's for a match it found in the last 30 days, or the price for choosing a person yourself
  select x.price into cost from public.citadel_matches x where x.uid = me and x.record = citadel_ask.record and x.created_at > now() - interval '30 days' order by x.created_at desc limit 1;
  -- asking about a post costs what the post shows: 10 when it was written as a checked professional, otherwise 5
  if cost is null then select case when (select l.kind from public.licences l where l.uid = r.uid and l.kind = r.role and l.status = 'checked' and (l.expires is null or l.expires >= current_date) limit 1) is null then 5 else 10 end into cost from public.citadel_records r where r.id = citadel_ask.record and r.uid = other; end if;
  insert into public.citadel_links (price, secret, asker, asked, record, note) values (coalesce(cost, public.citadel_price(other)), member is null, me, other, (select r.id from public.citadel_records r where r.id = citadel_ask.record and r.uid = other and not r.hidden and not r.waiting and r.review = 'ok'), citadel_ask.note) returning id into made;
  return made;
end $$;
create or replace function public.citadel_answer(link uuid, yes boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.citadel_links x set status = case when yes then 'accepted' else 'declined' end where x.id = link and x.asked = auth.uid() and x.status = 'asked';
  if not found then raise exception 'not found'; end if;
end $$;
-- ---- the next three are for the server only (supabase/functions/crti) ----
-- one of this person's records, and others to compare it with. Never who wrote them. Five searches a day, because each one costs money
create or replace function public.citadel_pool(who uuid, rec uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.citadel_records; begin
  perform pg_advisory_xact_lock(hashtextextended(who::text, 7));
  select r.* into m from public.citadel_records r join public.citadel_members p on p.uid = r.uid where r.id = rec and r.uid = who and not r.hidden and not r.waiting and r.review = 'ok' and not p.hidden; if not found then return jsonb_build_object('why', 'none'); end if;
  if (select count(*) from public.citadel_runs x where x.uid = who and x.created_at > now() - interval '1 day') >= 5 then return jsonb_build_object('why', 'limit'); end if;
  insert into public.citadel_runs (uid) values (who);
  return jsonb_build_object('mine', jsonb_build_object('niche', m.niche, 'kind', m.kind, 'title', m.title, 'body', left(m.body, 2000)), 'others', coalesce((select jsonb_agg(to_jsonb(q)) from (
    select r.id, r.niche, r.kind, r.title, left(r.body, 700) as body, (select l.kind from public.licences l where l.uid = r.uid and l.kind = r.role and l.status = 'checked' and (l.expires is null or l.expires >= current_date) limit 1) as licence
    from public.citadel_records r join public.citadel_members p on p.uid = r.uid where r.uid <> who and not r.hidden and not r.waiting and r.review = 'ok' and not p.hidden
    order by (r.niche = m.niche) desc, ts_rank(to_tsvector('simple', r.title || ' ' || r.body), (select coalesce(string_agg(quote_literal(w), ' | '), '''-''')::tsquery from (select distinct lexeme as w from unnest(to_tsvector('simple', m.title || ' ' || m.body)) limit 200) z)) desc, r.created_at desc limit 60) q), '[]'::jsonb));
end $$;
create or replace function public.citadel_found(who uuid, rec uuid, hits jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.citadel_matches x where x.source = rec and x.uid = who;
  insert into public.citadel_matches (source, record, uid, sure, price, why) select rec, (f->>'record')::uuid, who, (f->>'sure')::int, (f->>'price')::numeric, left(coalesce(f->>'why', ''), 220) from jsonb_array_elements(hits) f
    where exists (select 1 from public.citadel_records a where a.id = rec and a.uid = who) and exists (select 1 from public.citadel_records b where b.id = (f->>'record')::uuid and b.uid <> who);
end $$;
-- the AI moderator: it asks for one new post of the person who wrote it, and gives its answer
create or replace function public.citadel_check(who uuid, rec uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.citadel_records; begin
  update public.citadel_rules x set ai = true where x.id = 1 and not x.ai;
  update public.citadel_records r set tries = r.tries + 1 where r.id = rec and r.uid = who and not r.hidden and r.review <> 'held' and r.tries < 5 returning r.* into m; if not found then return null; end if;
  return jsonb_build_object('niche', m.niche, 'kind', m.kind, 'role', m.role, 'title', m.title, 'body', m.body);
end $$;
create or replace function public.citadel_verdict(rec uuid, ok boolean, note text) returns void language sql security definer set search_path = '' as
$$ update public.citadel_records r set review = case when ok then 'ok' else 'held' end, review_note = left(coalesce(note, ''), 220) where r.id = rec and r.review <> 'held' $$;
-- a payment opens its connection once, and only for the exact price. Anything else is sent back
create or replace function public.citadel_paid(session text, link uuid, cents int) returns text language plpgsql security definer set search_path = '' as $$
declare was text; done text; begin
  select p.result into was from public.citadel_payments p where p.session = citadel_paid.session; if found then return was; end if;
  update public.citadel_links x set status = 'open' where x.id = citadel_paid.link and x.status = 'accepted' and round(x.price * 100) = citadel_paid.cents; done := case when found then 'open' else 'refund' end;
  insert into public.citadel_payments (session, link, cents, result) values (citadel_paid.session, (select l.id from public.citadel_links l where l.id = citadel_paid.link), citadel_paid.cents, done);
  return done;
end $$;
-- either person can end it at any time
create or replace function public.citadel_close(link uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.citadel_links x set status = 'closed' where x.id = link and auth.uid() in (x.asker, x.asked) and x.status in ('asked','accepted','open');
  if not found then raise exception 'not found'; end if;
end $$;

-- the chat in the REMORA and DRACO apps: 40 messages a person a day. Only the count is kept, never the words
create table if not exists public.crti_chats (uid uuid not null references auth.users on delete cascade, day date not null default current_date, n int not null default 0, primary key (uid, day));
create or replace function public.crti_chat(who uuid) returns int language plpgsql security definer set search_path = '' as $$
declare k int; begin
  delete from public.crti_chats c where c.uid = who and c.day < current_date - 7;
  insert into public.crti_chats as c (uid, n) values (who, 1) on conflict (uid, day) do update set n = c.n + 1 where c.n < 40 returning c.n into k;
  return case when k is null then -1 else 40 - k end;
end $$;
alter table public.crti_chats enable row level security;
revoke all on public.crti_chats from public, anon, authenticated;
revoke execute on function public.crti_chat(uuid) from public, anon, authenticated;
grant execute on function public.crti_chat(uuid) to service_role;

-- who may do what
alter table public.citadel_members enable row level security;
alter table public.citadel_records enable row level security;
alter table public.citadel_links enable row level security;
alter table public.citadel_messages enable row level security;
alter table public.citadel_reports enable row level security;
alter table public.citadel_matches enable row level security;
alter table public.citadel_runs enable row level security;
alter table public.citadel_payments enable row level security;
alter table public.citadel_rules enable row level security;
revoke all on public.citadel_sources, public.citadel_rules, public.citadel_matches, public.citadel_runs, public.citadel_payments, public.citadel_members, public.citadel_records, public.citadel_links, public.citadel_messages, public.citadel_reports, public.citadel_people, public.citadel_board, public.citadel_mine, public.citadel_talk from anon, authenticated;
grant select on public.citadel_sources to anon, authenticated;
grant select on public.citadel_people, public.citadel_board, public.citadel_mine, public.citadel_talk to authenticated;
grant select (source, record, sure, price, why, created_at) on public.citadel_matches to authenticated;
grant select (uid, id, name, niche, niches, place, about, listed, contact), insert (name, niche, niches, place, about, listed, contact), update (name, niche, niches, place, about, listed, contact), delete on public.citadel_members to authenticated;
grant select (id, uid), insert (niche, kind, title, body, anon, role, deid, consent), delete on public.citadel_records to authenticated;
grant insert (link, body) on public.citadel_messages to authenticated;
grant insert (what, target, why) on public.citadel_reports to authenticated;
revoke execute on function public.citadel_in(), public.citadel_reader(), public.citadel_licence(text), public.citadel_open(uuid), public.citadel_limit(), public.citadel_clean(), public.citadel_ask(uuid, text, uuid), public.citadel_answer(uuid, boolean), public.citadel_close(uuid), public.citadel_price(uuid), public.citadel_pool(uuid, uuid), public.citadel_found(uuid, uuid, jsonb), public.citadel_check(uuid, uuid), public.citadel_verdict(uuid, boolean, text), public.citadel_paid(text, uuid, int) from public, anon, authenticated;
grant execute on function public.citadel_pool(uuid, uuid), public.citadel_found(uuid, uuid, jsonb), public.citadel_check(uuid, uuid), public.citadel_verdict(uuid, boolean, text), public.citadel_paid(text, uuid, int) to service_role;
grant select on public.citadel_links to service_role;
grant execute on function public.citadel_in(), public.citadel_reader(), public.citadel_licence(text), public.citadel_open(uuid), public.citadel_ask(uuid, text, uuid), public.citadel_answer(uuid, boolean), public.citadel_close(uuid) to authenticated;
drop policy if exists "member: see own" on public.citadel_members;
drop policy if exists "member: join" on public.citadel_members;
drop policy if exists "member: edit own" on public.citadel_members;
drop policy if exists "member: leave" on public.citadel_members;
create policy "member: see own" on public.citadel_members for select to authenticated using (uid = (select auth.uid()));
create policy "member: join" on public.citadel_members for insert to authenticated with check (uid = (select auth.uid()));
create policy "member: edit own" on public.citadel_members for update to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
create policy "member: leave" on public.citadel_members for delete to authenticated using (uid = (select auth.uid()) and not hidden);
drop policy if exists "record: see own" on public.citadel_records;
drop policy if exists "record: add" on public.citadel_records;
drop policy if exists "record: delete own" on public.citadel_records;
create policy "record: see own" on public.citadel_records for select to authenticated using (uid = (select auth.uid()));
-- an animal patient's case may be added only by a vet, and a person's only by a doctor, once their licence has been checked
create policy "record: add" on public.citadel_records for insert to authenticated with check (uid = (select auth.uid()) and public.citadel_in() and (kind <> 'case' or public.citadel_licence('vet')) and (kind <> 'patient' or public.citadel_licence('doctor')));
create policy "record: delete own" on public.citadel_records for delete to authenticated using (uid = (select auth.uid()));
drop policy if exists "message: write" on public.citadel_messages;
create policy "message: write" on public.citadel_messages for insert to authenticated with check (uid = (select auth.uid()) and public.citadel_in() and public.citadel_open(link));
drop policy if exists "report: send" on public.citadel_reports;
create policy "report: send" on public.citadel_reports for insert to authenticated with check (uid = (select auth.uid()) and public.citadel_in());
drop policy if exists "match: see own" on public.citadel_matches;
create policy "match: see own" on public.citadel_matches for select to authenticated using (uid = (select auth.uid()));
