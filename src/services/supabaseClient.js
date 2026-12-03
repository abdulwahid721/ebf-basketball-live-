import { createClient } from '@supabase/supabase-js';

export const getSupabaseConfig = () => {
  const localUrl = localStorage.getItem('ebf_supabase_url');
  const localKey = localStorage.getItem('ebf_supabase_key');

  const supabaseUrl = localUrl || import.meta.env.VITE_SUPABASE_URL || '';
  const supabaseKey = localKey || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  return {
    supabaseUrl,
    supabaseKey,
    isConfigured: Boolean(supabaseUrl && supabaseKey),
    isEnvConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY),
  };
};

let supabaseInstance = null;
let cachedConfigKey = '';

export const saveSupabaseConfig = (url, key) => {
  if (url && key) {
    // Strip trailing /rest/v1 or slashes if user pasted the Data API endpoint URL
    const cleanUrl = url
      .trim()
      .replace(/\/rest\/v1\/?$/i, '')
      .replace(/\/+$/, '');
    localStorage.setItem('ebf_supabase_url', cleanUrl);
    localStorage.setItem('ebf_supabase_key', key.trim());
  } else {
    localStorage.removeItem('ebf_supabase_url');
    localStorage.removeItem('ebf_supabase_key');
  }
  supabaseInstance = null;
  cachedConfigKey = '';
};

export const getSupabase = () => {
  const { supabaseUrl, supabaseKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;

  const configKey = `${supabaseUrl}::${supabaseKey}`;
  if (!supabaseInstance || cachedConfigKey !== configKey) {
    try {
      supabaseInstance = createClient(supabaseUrl, supabaseKey, {
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
      });
      cachedConfigKey = configKey;
    } catch (e) {
      console.error('Error initializing Supabase client:', e);
      return null;
    }
  }
  return supabaseInstance;
};

// Map React team object <-> Supabase teams row
const teamToRow = (team) => ({
  id: team.id,
  name: team.name,
  short_name: team.shortName,
  logo_url: team.logoUrl || null,
  logo_bg: team.logoBg || 'bg-slate-700',
  logo_color: team.logoColor || 'text-white',
  badge: team.badge || '🏀',
  gp: team.gp ?? 0,
  w: team.w ?? 0,
  l: team.l ?? 0,
  pf: team.pf ?? 0,
  pa: team.pa ?? 0,
  pd: team.pd ?? 0,
  form: team.form || [],
  pts: team.pts ?? 0,
  coach: team.coach || null,
  arena: team.arena || null,
  roster: team.roster || [],
  updated_at: new Date().toISOString(),
});

const rowToTeam = (row) => ({
  id: row.id,
  name: row.name,
  shortName: row.short_name,
  logoUrl: row.logo_url || '',
  logoBg: row.logo_bg || 'bg-slate-700',
  logoColor: row.logo_color || 'text-white',
  badge: row.badge || '🏀',
  gp: row.gp ?? 0,
  w: row.w ?? 0,
  l: row.l ?? 0,
  pf: row.pf ?? 0,
  pa: row.pa ?? 0,
  pd: row.pd ?? 0,
  form: Array.isArray(row.form) ? row.form : [],
  pts: row.pts ?? 0,
  coach: row.coach || '',
  arena: row.arena || '',
  roster: Array.isArray(row.roster) ? row.roster : [],
});

// Map React match object <-> Supabase matches row
const matchToRow = (match) => ({
  id: match.id,
  round: match.round ?? 5,
  status: match.status || 'UPCOMING',
  quarter: match.quarter || null,
  time_remaining: match.timeRemaining || null,
  time_label: match.matchDay
    ? `${match.matchDay} | ${match.time || ''}`.trim()
    : match.time || null,
  venue: match.venue || '',
  home_team_id: match.homeTeamId,
  away_team_id: match.awayTeamId,
  home_score: match.homeScore ?? 0,
  away_score: match.awayScore ?? 0,
  quarters: match.quarters || null,
  top_performers: {
    topScorer: match.topScorer || '',
    countedInBase: Boolean(match.countedInBase),
    performers: Array.isArray(match.topPerformers) ? match.topPerformers : [],
  },
  updated_at: new Date().toISOString(),
});

const rowToMatch = (row) => {
  const rawTop = row.top_performers;
  const topScorer =
    rawTop && !Array.isArray(rawTop) && typeof rawTop === 'object'
      ? rawTop.topScorer || ''
      : '';
  const countedInBase =
    rawTop && !Array.isArray(rawTop) && typeof rawTop === 'object'
      ? Boolean(rawTop.countedInBase)
      : false;
  const topPerformers = Array.isArray(rawTop)
    ? rawTop
    : rawTop && Array.isArray(rawTop.performers)
    ? rawTop.performers
    : undefined;

  const rawTimeLabel = row.time_label || '';
  const hasDaySplit = rawTimeLabel.includes(' | ');
  const [matchDay, time] = hasDaySplit
    ? rawTimeLabel.split(' | ').map((s) => s.trim())
    : [undefined, rawTimeLabel || undefined];

  return {
    id: row.id,
    round: row.round ?? 5,
    status: row.status || 'UPCOMING',
    countedInBase,
    quarter: row.quarter || undefined,
    timeRemaining: row.time_remaining || undefined,
    matchDay: matchDay || undefined,
    time: time || undefined,
    venue: row.venue || '',
    homeTeamId: row.home_team_id,
    awayTeamId: row.away_team_id,
    homeScore: row.home_score ?? 0,
    awayScore: row.away_score ?? 0,
    quarters: row.quarters || undefined,
    topScorer: topScorer || undefined,
    topPerformers,
  };
};

export async function fetchLeagueState(client) {
  const [teamsRes, matchesRes, settingsRes, newsRes, leagueMapRes] = await Promise.all([
    client.from('teams').select('*'),
    client.from('matches').select('*').order('id', { ascending: true }),
    client.from('app_settings').select('*').eq('id', 'default').maybeSingle(),
    client.from('app_settings').select('*').eq('id', 'news').maybeSingle(),
    client.from('app_settings').select('*').eq('id', 'league_map').maybeSingle(),
  ]);

  if (teamsRes.error) throw teamsRes.error;
  if (matchesRes.error) throw matchesRes.error;
  if (settingsRes.error) throw settingsRes.error;

  const teamLeagues = leagueMapRes.data?.brand?.teamLeagues || {};
  const matchLeagues = leagueMapRes.data?.brand?.matchLeagues || {};

  return {
    teams: teamsRes.data?.length
      ? teamsRes.data.map((row) => ({ ...rowToTeam(row), leagueId: teamLeagues[row.id] || 'men' }))
      : null,
    matches: matchesRes.data?.length
      ? matchesRes.data.map((row) => ({ ...rowToMatch(row), leagueId: matchLeagues[row.id] || 'men' }))
      : null,
    brand: settingsRes.data?.brand || null,
    news: Array.isArray(newsRes.data?.brand?.items) ? newsRes.data.brand.items : null,
  };
}

export async function syncAllToSupabase(client, { teams, matches, brand, news }) {
  const ops = [];
  if (teams?.length) {
    ops.push(client.from('teams').upsert(teams.map(teamToRow), { onConflict: 'id' }));
  }
  if (matches?.length) {
    ops.push(client.from('matches').upsert(matches.map(matchToRow), { onConflict: 'id' }));
  }
  if (teams?.length || matches?.length) {
    const teamLeagues = Object.fromEntries((teams || []).map((t) => [t.id, t.leagueId || 'men']));
    const matchLeagues = Object.fromEntries((matches || []).map((m) => [m.id, m.leagueId || 'men']));
    ops.push(
      client.from('app_settings').upsert(
        {
          id: 'league_map',
          brand: { teamLeagues, matchLeagues },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
    );
  }
  if (brand) {
    ops.push(
      client.from('app_settings').upsert(
        {
          id: 'default',
          brand: brand || {},
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
    );
  }
  if (Array.isArray(news)) {
    ops.push(
      client.from('app_settings').upsert(
        {
          id: 'news',
          brand: { items: news },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      )
    );
  }

  const results = await Promise.all(ops);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}

export async function deleteMatchFromSupabase(client, matchId) {
  if (!client || !matchId) return;
  const { error } = await client.from('matches').delete().eq('id', matchId);
  if (error) throw error;
}

export async function deleteTeamFromSupabase(client, teamId) {
  if (!client || !teamId) return;
  const { error } = await client.from('teams').delete().eq('id', teamId);
  if (error) throw error;
}

// Idempotent SQL setup script (Public Read, Authenticated Admin Write Only)
export const SUPABASE_SQL_SETUP = `-- 1. Teams & Standings Table (includes club logos & player rosters)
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
`;
