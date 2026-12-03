-- EBF Basketball Live: Supabase Admin Database Schema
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

-- 3. League Branding & Admin PIN Table
create table if not exists public.app_settings (
  id text primary key default 'default',
  brand jsonb not null default '{}'::jsonb,
  admin_pin text not null default '1234',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Enable Row Level Security (RLS) & Policies
alter table public.teams enable row level security;
alter table public.matches enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "Public read teams" on public.teams;
drop policy if exists "Admin write teams" on public.teams;
create policy "Public read teams" on public.teams for select using (true);
create policy "Admin write teams" on public.teams for all using (true) with check (true);

drop policy if exists "Public read matches" on public.matches;
drop policy if exists "Admin write matches" on public.matches;
create policy "Public read matches" on public.matches for select using (true);
create policy "Admin write matches" on public.matches for all using (true) with check (true);

drop policy if exists "Public read settings" on public.app_settings;
drop policy if exists "Admin write settings" on public.app_settings;
create policy "Public read settings" on public.app_settings for select using (true);
create policy "Admin write settings" on public.app_settings for all using (true) with check (true);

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
