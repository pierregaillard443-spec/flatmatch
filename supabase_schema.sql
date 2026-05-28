-- ============================================================
--  FlatMatch — Supabase schema + security (RLS)
--  Paste this whole file into Supabase > SQL Editor > Run.
-- ============================================================

-- 1) Main table: every form response (offering or looking)
create table if not exists public.responses (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  role         text not null check (role in ('offering','looking')),
  city         text not null check (city in ('London','Madrid','Paris')),
  name         text not null,
  contact      text not null,
  hood         text,
  type         text,
  start_date   date,
  end_date     date,
  price        numeric,
  nego         text,
  share        text,
  gender       text,
  flex         text,
  note         text,
  photos       text[] default '{}'           -- public URLs of uploaded photos
);

-- 2) Match status, set by admins (one row per looking↔offering pair)
create table if not exists public.match_status (
  pair_key     text primary key,             -- "<lookingId>__<offeringId>"
  status       text not null default 'todo'
               check (status in ('todo','contacted','talking','matched','dropped')),
  updated_at   timestamptz not null default now()
);

-- ============================================================
--  ROW LEVEL SECURITY
--  Goal: the public can ONLY insert a response (fill the form).
--  Nobody anonymous can read anything. All reads/updates happen
--  server-side with the service_role key (which bypasses RLS).
-- ============================================================

alter table public.responses    enable row level security;
alter table public.match_status enable row level security;

-- Allow anonymous + authenticated visitors to INSERT a response only.
drop policy if exists "public can insert responses" on public.responses;
create policy "public can insert responses"
  on public.responses for insert
  to anon, authenticated
  with check (true);

-- No SELECT/UPDATE/DELETE policy for anon  => reading is blocked for the public.
-- (The admin API uses the service_role key, which bypasses RLS entirely.)

-- match_status: no public policies at all => fully locked to service_role.

-- ============================================================
--  STORAGE bucket for flat photos
-- ============================================================
insert into storage.buckets (id, name, public)
values ('flat-photos','flat-photos', true)
on conflict (id) do nothing;

-- Allow anyone to upload into the flat-photos bucket (needed for the public form).
drop policy if exists "public can upload flat photos" on storage.objects;
create policy "public can upload flat photos"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'flat-photos');

-- Allow public read of photos (they are shown in the admin and are not sensitive).
drop policy if exists "public can read flat photos" on storage.objects;
create policy "public can read flat photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'flat-photos');
