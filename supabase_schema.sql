-- EBF Basketball Live: Secure Supabase Admin Database Schema
-- Paste this into Supabase Dashboard -> SQL Editor -> Run

-- 1. Teams & Standings Table (includes club logos & player rosters)
create table if not exists public.teams (
  id text primary key,
  name text not null,
  short_name text not null,
  logo_url text,
  logo_bg text default 'bg-slate-700',
  logo_color text default 'text-white',
  badge text default '🏀',
  gp integer default 0,
  w integer default 0,
  l integer default 0,
  pf integer default 0,
  pa integer default 0,
  pd integer default 0,
  form text[] default '{}',
  pts integer default 0,
  coach text,
  arena text,
  roster jsonb default '[]'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Matches & Live Scoreboard Table
create table if not exists public.matches (
  id text primary key,
  round integer not null default 5,
  status text not null default 'UPCOMING',
  quarter text,
  time_remaining text,
  time_label text,
  venue text,
  home_team_id text not null,
  away_team_id text not null,
  home_score integer default 0,
  away_score integer default 0,
  quarters jsonb,
  top_performers jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. League Branding Table
create table if not exists public.app_settings (
  id text primary key default 'default',
  brand jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Grant Table Permissions + Enable Strict Row Level Security
grant usage on schema public to anon, authenticated;
grant select on public.teams, public.matches, public.app_settings to anon, authenticated;
grant insert, update, delete on public.teams, public.matches, public.app_settings to authenticated;

alter table public.teams enable row level security;
alter table public.matches enable row level security;
alter table public.app_settings enable row level security;

-- Clean up any old permissive policies
drop policy if exists "Public read teams" on public.teams;
drop policy if exists "Admin write teams" on public.teams;
drop policy if exists "Authenticated insert teams" on public.teams;
drop policy if exists "Authenticated update teams" on public.teams;
drop policy if exists "Authenticated delete teams" on public.teams;

create policy "Public read teams" on public.teams for select using (true);
create policy "Authenticated insert teams" on public.teams for insert to authenticated with check (true);
create policy "Authenticated update teams" on public.teams for update to authenticated using (true) with check (true);
create policy "Authenticated delete teams" on public.teams for delete to authenticated using (true);

drop policy if exists "Public read matches" on public.matches;
drop policy if exists "Admin write matches" on public.matches;
drop policy if exists "Authenticated insert matches" on public.matches;
drop policy if exists "Authenticated update matches" on public.matches;
drop policy if exists "Authenticated delete matches" on public.matches;

create policy "Public read matches" on public.matches for select using (true);
create policy "Authenticated insert matches" on public.matches for insert to authenticated with check (true);
create policy "Authenticated update matches" on public.matches for update to authenticated using (true) with check (true);
create policy "Authenticated delete matches" on public.matches for delete to authenticated using (true);

drop policy if exists "Public read settings" on public.app_settings;
drop policy if exists "Admin write settings" on public.app_settings;
drop policy if exists "Authenticated insert settings" on public.app_settings;
drop policy if exists "Authenticated update settings" on public.app_settings;
drop policy if exists "Authenticated delete settings" on public.app_settings;

create policy "Public read settings" on public.app_settings for select using (true);
create policy "Authenticated insert settings" on public.app_settings for insert to authenticated with check (true);
create policy "Authenticated update settings" on public.app_settings for update to authenticated using (true) with check (true);
create policy "Authenticated delete settings" on public.app_settings for delete to authenticated using (true);

-- 5. Enable Realtime Publications safely
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'teams'
  ) then
    alter publication supabase_realtime add table public.teams;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'matches'
  ) then
    alter publication supabase_realtime add table public.matches;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_settings'
  ) then
    alter publication supabase_realtime add table public.app_settings;
  end if;
end $$;
