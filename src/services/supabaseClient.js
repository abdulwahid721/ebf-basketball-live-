import { createClient } from '@supabase/supabase-js';

// Default Supabase config can come from Vite env variables or localStorage
export const getSupabaseConfig = () => {
  const localUrl = localStorage.getItem('ebf_supabase_url');
  const localKey = localStorage.getItem('ebf_supabase_key');

  const supabaseUrl = localUrl || import.meta.env.VITE_SUPABASE_URL || '';
  const supabaseKey = localKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  return { supabaseUrl, supabaseKey, isConfigured: Boolean(supabaseUrl && supabaseKey) };
};

export const saveSupabaseConfig = (url, key) => {
  if (url && key) {
    localStorage.setItem('ebf_supabase_url', url.trim());
    localStorage.setItem('ebf_supabase_key', key.trim());
  } else {
    localStorage.removeItem('ebf_supabase_url');
    localStorage.removeItem('ebf_supabase_key');
  }
};

let supabaseInstance = null;

export const getSupabase = () => {
  const { supabaseUrl, supabaseKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  if (!supabaseInstance) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseKey, {
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
      });
    } catch (e) {
      console.error('Error initializing Supabase client:', e);
      return null;
    }
  }
  return supabaseInstance;
};

// SQL setup script to copy-paste into Supabase SQL Editor
export const SUPABASE_SQL_SETUP = `-- 1. Create Matches Table
create table if not exists public.matches (
  id text primary key,
  round integer not null,
  status text not null,
  quarter text,
  time_remaining text,
  venue text,
  home_team_id text not null,
  away_team_id text not null,
  home_score integer default 0,
  away_score integer default 0,
  quarters jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Create Teams Table
create table if not exists public.teams (
  id text primary key,
  name text not null,
  short_name text not null,
  gp integer default 0,
  w integer default 0,
  l integer default 0,
  pf integer default 0,
  pa integer default 0,
  pd integer default 0,
  form text[],
  pts integer default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable Row Level Security (RLS) & Allow Public Read/Write for live scorekeeping
alter table public.matches enable row level security;
alter table public.teams enable row level security;

create policy "Allow all read" on public.matches for select using (true);
create policy "Allow all insert" on public.matches for insert with check (true);
create policy "Allow all update" on public.matches for update using (true);

create policy "Allow all read" on public.teams for select using (true);
create policy "Allow all insert" on public.teams for insert with check (true);
create policy "Allow all update" on public.teams for update using (true);

-- 4. Enable Realtime Publications
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.teams;
`;
