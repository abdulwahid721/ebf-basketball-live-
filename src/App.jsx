import React, { useState, useEffect, useRef, useMemo } from 'react';
import Header from './components/Header';
import StandingsTable from './components/StandingsTable';
import MatchesView from './components/MatchesView';
import RostersView from './components/RostersView';
import LineupsView from './components/LineupsView';
import { NewsView } from './components/NewsView';
import DeveloperView from './components/DeveloperView';
import ScorekeeperModal from './components/ScorekeeperModal';
import ShareModal from './components/ShareModal';
import DatabaseSettingsModal from './components/DatabaseSettingsModal';
import OfficialAuthModal from './components/OfficialAuthModal';
import MobileBottomNav from './components/MobileBottomNav';
import ScoreboardTicker from './components/ScoreboardTicker';
import SplashLoader from './components/SplashLoader';
import {
  INITIAL_LEAGUES,
  SEASONS,
  ROUNDS,
  INITIAL_TEAMS,
  INITIAL_MATCHES,
  INITIAL_NEWS,
} from './data/mockData';
import {
  getSupabase,
  getSupabaseConfig,
  fetchLeagueState,
  syncAllToSupabase,
  deleteMatchFromSupabase,
  deleteTeamFromSupabase,
} from './services/supabaseClient';
import { TRANSLATIONS } from './i18n/translations';
import { computeStandings } from './utils/standingsEngine';

const DEFAULT_BRAND = {
  logoUrl: '/ebf-logo.jpg',
  title: 'EBF League Standings',
  subtitle: 'Ethiopian Basketball Federation',
  navTitle: 'EBF BASKETBALL',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('standings');
  const [selectedLeague, setSelectedLeague] = useState(INITIAL_LEAGUES[0]);
  const [selectedSeason, setSelectedSeason] = useState(SEASONS[0]);
  const [selectedRound, setSelectedRound] = useState(ROUNDS[4]); // Round 5 ACTIVE
  const [roundOnly, setRoundOnly] = useState(false);
  const [selectedRosterTeamId, setSelectedRosterTeamId] = useState(null);
  const [rosterFocusNonce, setRosterFocusNonce] = useState(0);
  const [selectedLineupMatchId, setSelectedLineupMatchId] = useState('');

  const handleSelectTeam = (teamId) => {
    if (!teamId) return;
    setSelectedRosterTeamId(teamId);
    setRosterFocusNonce((n) => n + 1);
    setActiveTab('rosters');
  };

  // Language (EN / Amharic) & Theme (Bright / Dark) preferences
  const [lang, setLang] = useState(() => localStorage.getItem('ebf_lang_v1') || 'en');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('ebf_theme_v1') === 'dark');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    localStorage.setItem('ebf_lang_v1', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('ebf_theme_v1', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
    const themeMeta = document.querySelector("meta[name='theme-color']");
    if (themeMeta) {
      themeMeta.content = isDark ? '#0f172a' : '#ffffff';
    }
  }, [isDark]);

  // Persistent state with localStorage fallback
  const [brand, setBrand] = useState(() => {
    try {
      const saved = localStorage.getItem('ebf_brand_v1');
      return saved ? { ...DEFAULT_BRAND, ...JSON.parse(saved) } : DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  const [news, setNews] = useState(() => {
    try {
      const saved = localStorage.getItem('ebf_news_v1');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_NEWS;
    } catch {
      return INITIAL_NEWS;
    }
  });

  const [teams, setTeams] = useState(() => {
    try {
      const saved = localStorage.getItem('ebf_teams_v1');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TEAMS;
    } catch {
      return INITIAL_TEAMS;
    }
  });

  const [matches, setMatches] = useState(() => {
    try {
      const saved = localStorage.getItem('ebf_matches_v3');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MATCHES;
    } catch {
      return INITIAL_MATCHES;
    }
  });

  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false);
  const [dbConfigVersion, setDbConfigVersion] = useState(0);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [syncError, setSyncError] = useState('');
  const [isScorekeeperOpen, setIsScorekeeperOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDbSettingsOpen, setIsDbSettingsOpen] = useState(false);
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const dbSaveTimerRef = useRef(null);
  const lastLocalEditAtRef = useRef(0);
  const channelRef = useRef(null);
  const teamsRef = useRef(teams);
  const matchesRef = useRef(matches);
  const brandRef = useRef(brand);
  const newsRef = useRef(news);

  useEffect(() => { teamsRef.current = teams; }, [teams]);
  useEffect(() => { matchesRef.current = matches; }, [matches]);
  useEffect(() => { brandRef.current = brand; }, [brand]);
  useEffect(() => {
    newsRef.current = news;
    try { localStorage.setItem('ebf_news_v1', JSON.stringify(news)); } catch {}
  }, [news]);
  
  // Authenticated Official Admin State (via Supabase Auth, strictly hidden from public fan view)
  const [adminUser, setAdminUser] = useState(null);
  const isAdmin = Boolean(adminUser);

  // Secret Official Admin route (/official-admin)
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    try {
      return window.location.pathname.replace(/\/+$/, '') === '/official-admin';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(window.location.pathname.replace(/\/+$/, '') === '/official-admin');
    };
    window.addEventListener('popstate', handlePopState);
    const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    setIsSplashVisible(true);
    setActiveTab(nextTab);
    setTimeout(() => {
      setIsSplashVisible(false);
    }, 450);
  };

  const handleOpenMatchLineup = (matchId) => {
    setSelectedLineupMatchId(matchId);
    handleTabChange('lineups');
  };

  return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const exitAdminRouteToPublic = () => {
    window.history.replaceState({}, '', '/');
    setIsAdminRoute(false);
  };

  const handleLogoutAdmin = async () => {
    const client = getSupabase();
    if (client) {
      await client.auth.signOut().catch(() => {});
    }
    setAdminUser(null);
    exitAdminRouteToPublic();
  };

  // Sync to local storage & update browser tab icon
  useEffect(() => {
    localStorage.setItem('ebf_brand_v1', JSON.stringify(brand));
    const favicon = document.querySelector("link[rel='icon']");
    if (favicon && brand?.logoUrl) {
      favicon.href = brand.logoUrl;
    }
  }, [brand]);

  useEffect(() => {
    localStorage.setItem('ebf_teams_v1', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('ebf_matches_v3', JSON.stringify(matches));
  }, [matches]);

  // Real-time Supabase Auth + Data Load + Subscription
  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setIsDatabaseConnected(false);
      setAdminUser(null);
      channelRef.current = null;
      return;
    }

    let isCancelled = false;

    // Restore authenticated admin session if signed in
    client.auth.getSession().then(({ data }) => {
      if (!isCancelled) {
        setAdminUser(data?.session?.user || null);
      }
    });

    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      if (!isCancelled) {
        setAdminUser(session?.user || null);
      }
    });

    const loadInitialFromCloud = async () => {
      try {
        const cloudData = await fetchLeagueState(client);
        if (isCancelled) return;
        if (cloudData.teams) setTeams(cloudData.teams);
        if (cloudData.matches) setMatches(cloudData.matches);
        if (cloudData.brand && Object.keys(cloudData.brand).length > 0) {
          setBrand((prev) => ({ ...prev, ...cloudData.brand }));
        }
        if (Array.isArray(cloudData.news)) setNews(cloudData.news);
        setIsDatabaseConnected(true);
      } catch (err) {
        console.warn('Supabase initial fetch skipped:', err?.message);
      }
    };

    loadInitialFromCloud();

    // Channel for real-time live score, branding & Postgres DB changes
    const channel = client
      .channel('ebf_basketball_live', {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'score_update' }, (msg) => {
        const data = msg?.payload || msg;
        if (data?.matches) setMatches(data.matches);
        if (data?.syncPing) loadInitialFromCloud();
      })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => loadInitialFromCloud()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'teams' },
        () => loadInitialFromCloud()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_settings' },
        () => loadInitialFromCloud()
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsDatabaseConnected(true);
        }
      });

    channelRef.current = channel;

    // Auto-refresh on tab focus / visibility return & every 6s while visible (ensures fan portal always updates even if mobile WebSocket slept)
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadInitialFromCloud();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastLocalEditAtRef.current > 8000) {
        loadInitialFromCloud();
      }
    }, 6000);

    // Cross-tab instant sync on same device via localStorage events
    const handleStorageSync = (e) => {
      try {
        if (e.key === 'ebf_matches_v3' && e.newValue) {
          setMatches(JSON.parse(e.newValue));
        } else if (e.key === 'ebf_teams_v1' && e.newValue) {
          setTeams(JSON.parse(e.newValue));
        } else if (e.key === 'ebf_brand_v1' && e.newValue) {
          setBrand((prev) => ({ ...prev, ...JSON.parse(e.newValue) }));
        }
      } catch {
        // Ignore malformed storage values
      }
    };
    window.addEventListener('storage', handleStorageSync);

    const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    setIsSplashVisible(true);
    setActiveTab(nextTab);
    setTimeout(() => {
      setIsSplashVisible(false);
    }, 450);
  };

  const handleOpenMatchLineup = (matchId) => {
    setSelectedLineupMatchId(matchId);
    handleTabChange('lineups');
  };

  return () => {
      isCancelled = true;
      channelRef.current = null;
      clearInterval(pollInterval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('storage', handleStorageSync);
      authListener?.subscription?.unsubscribe();
      client.removeChannel(channel);
    };
  }, [dbConfigVersion]);

  // Broadcast live & persist to Supabase Postgres
  const broadcastUpdate = (updatedMatches, updatedTeams, updatedBrand = brandRef.current, updatedNews = newsRef.current) => {
    lastLocalEditAtRef.current = Date.now();
    const client = getSupabase();
    if (!client) return;

    // Send lightweight match-only broadcast for instant live score ticks
    if (channelRef.current && updatedMatches) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'score_update',
        payload: {
          matches: updatedMatches,
          ts: Date.now(),
        },
      });
    }

    setSyncStatus('saving');
    setSyncError('');

    if (dbSaveTimerRef.current) clearTimeout(dbSaveTimerRef.current);
    dbSaveTimerRef.current = setTimeout(async () => {
      try {
        await syncAllToSupabase(client, {
          teams: updatedTeams,
          matches: updatedMatches,
          brand: updatedBrand,
          news: updatedNews,
        });
        setSyncStatus('saved');
        // Notify connected fans to pull fresh DB state (teams/logos/matches)
        if (channelRef.current) {
          channelRef.current.send({
            type: 'broadcast',
            event: 'score_update',
            payload: { syncPing: Date.now() },
          });
        }
      } catch (err) {
        console.warn('Supabase sync failed:', err?.message);
        setSyncStatus('error');
        setSyncError(err?.message || 'Failed to save changes to Supabase.');
      }
    }, 250);
  };

  const isLiveMatchActive = matches.some((m) => m.status === 'LIVE');

  // Quick Score Handler
  const handleQuickScore = (matchId, side, amount) => {
    setMatches((prev) => {
      const updated = prev.map((m) => {
        if (m.id !== matchId) return m;
        const newHome = side === 'home' ? m.homeScore + amount : m.homeScore;
        const newAway = side === 'away' ? m.awayScore + amount : m.awayScore;
        const newQuarters = { ...m.quarters };
        const qIdx = m.quarter === 'Q1' ? 0 : m.quarter === 'Q2' ? 1 : m.quarter === 'Q3' ? 2 : 3;
        if (newQuarters[side]) {
          newQuarters[side] = [...newQuarters[side]];
          newQuarters[side][qIdx] = (newQuarters[side][qIdx] || 0) + amount;
        }
        return {
          ...m,
          homeScore: newHome,
          awayScore: newAway,
          quarters: newQuarters,
        };
      });
      broadcastUpdate(updated, teamsRef.current, brandRef.current);
      return updated;
    });
  };

  const leagueTeams = useMemo(
    () => teams.filter((t) => (t.leagueId || 'men') === selectedLeague.id),
    [teams, selectedLeague.id]
  );

  const leagueMatches = useMemo(
    () => matches.filter((m) => (m.leagueId || 'men') === selectedLeague.id),
    [matches, selectedLeague.id]
  );

  const liveStandingsTeams = useMemo(
    () => computeStandings(leagueTeams, leagueMatches, { roundOnly, selectedRound }),
    [leagueTeams, leagueMatches, roundOnly, selectedRound]
  );

  const fullStandingsTeams = useMemo(
    () => computeStandings(leagueTeams, leagueMatches),
    [leagueTeams, leagueMatches]
  );

  // Mark match FINISHED — standings recalculate automatically from live & finished matches without double-counting
  const handleFinishMatch = (matchId) => {
    const match = matchesRef.current.find((m) => m.id === matchId);
    if (!match || match.status === 'FINISHED') return;

    const updatedMatches = matchesRef.current.map((m) =>
      m.id === matchId ? { ...m, status: 'FINISHED' } : m
    );
    setMatches(updatedMatches);
    broadcastUpdate(updatedMatches, teamsRef.current, brandRef.current);
  };

  // Hide initial EBF splash loader smoothly after mount
  useEffect(() => {
    const timer = setTimeout(() => setIsSplashVisible(false), 750);
    const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    setIsSplashVisible(true);
    setActiveTab(nextTab);
    setTimeout(() => {
      setIsSplashVisible(false);
    }, 450);
  };

  const handleOpenMatchLineup = (matchId) => {
    setSelectedLineupMatchId(matchId);
    handleTabChange('lineups');
  };

  return () => clearTimeout(timer);
  }, []);

  const handleRefreshPage = async () => {
    setIsSplashVisible(true);
    const client = getSupabase();
    if (client) {
      try {
        const cloudData = await fetchLeagueState(client);
        if (cloudData.teams) setTeams(cloudData.teams);
        if (cloudData.matches) setMatches(cloudData.matches);
        if (cloudData.brand && Object.keys(cloudData.brand).length > 0) {
          setBrand((prev) => ({ ...prev, ...cloudData.brand }));
        }
        if (Array.isArray(cloudData.news)) setNews(cloudData.news);
      } catch (err) {
        console.warn('Refresh fetch error:', err?.message);
      }
    }
    setTimeout(() => setIsSplashVisible(false), 650);
  };

  const handleDeleteMatch = (matchId) => {
    const updated = matchesRef.current.filter((m) => m.id !== matchId);
    setMatches(updated);
    const client = getSupabase();
    if (client) {
      deleteMatchFromSupabase(client, matchId).catch((err) =>
        console.warn('Supabase delete match failed:', err?.message)
      );
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'score_update',
          payload: { matches: updated, syncPing: Date.now() },
        });
      }
    }
  };

  const handleDeleteTeam = (teamId) => {
    const updated = teamsRef.current.filter((t) => t.id !== teamId);
    setTeams(updated);
    const client = getSupabase();
    if (client) {
      deleteTeamFromSupabase(client, teamId).catch((err) =>
        console.warn('Supabase delete team failed:', err?.message)
      );
      if (channelRef.current) {
        channelRef.current.send({
          type: 'broadcast',
          event: 'score_update',
          payload: { syncPing: Date.now() },
        });
      }
    }
  };

  const handleResetData = () => {
    localStorage.removeItem('ebf_teams_v1');
    localStorage.removeItem('ebf_matches_v3');

    // Preserve all clubs (Men's, Women's, U-20 Youth), logos, and rosters while resetting standings & player stats to 0
    const resetTeams = teamsRef.current.map((tm) => ({
      ...tm,
      gp: 0,
      w: 0,
      l: 0,
      pf: 0,
      pa: 0,
      pd: 0,
      form: [],
      pts: 0,
      roster: (tm.roster || []).map((p) => ({
        ...p,
        ppg: 0,
        rpg: 0,
        apg: 0,
        spg: 0,
      })),
    }));

    const resetMatches = matchesRef.current.map((m) => ({
      ...m,
      status: 'UPCOMING',
      homeScore: 0,
      awayScore: 0,
      quarters: { home: [0, 0, 0, 0], away: [0, 0, 0, 0] },
      topScorer: '',
    }));

    setTeams(resetTeams);
    setMatches(resetMatches);
    broadcastUpdate(resetMatches, resetTeams, brandRef.current);
  };

  const handleTabChange = (nextTab) => {
    if (nextTab === activeTab) return;
    setIsSplashVisible(true);
    setActiveTab(nextTab);
    setTimeout(() => {
      setIsSplashVisible(false);
    }, 450);
  };

  const handleOpenMatchLineup = (matchId) => {
    setSelectedLineupMatchId(matchId);
    handleTabChange('lineups');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif] transition-colors">
      
      {/* Branded EBF Splash / Refresh Screen */}
      <SplashLoader
        visible={isSplashVisible}
        logoUrl={brand?.logoUrl}
        title={lang === 'am' && brand?.navTitle === 'EBF BASKETBALL' ? t.navTitleDefault : brand?.navTitle}
        subtitle={lang === 'am' && brand?.subtitle === 'Ethiopian Basketball Federation' ? t.leagueSubtitleDefault : brand?.subtitle}
      />

      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        brand={brand}
        t={t}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'am' : 'en'))}
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        onRefresh={handleRefreshPage}
        isAdmin={isAdmin}
        onLogoutAdmin={handleLogoutAdmin}
        onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
        onOpenDatabaseSettings={() => setIsDbSettingsOpen(true)}
        isLiveMatchActive={isLiveMatchActive}
        isDatabaseConnected={isDatabaseConnected}
      />

      {/* NBA-Style Live Scoreboard Ticker */}
      <ScoreboardTicker
        matches={leagueMatches}
        teams={fullStandingsTeams}
        t={t}
        onSelectMatch={() => setActiveTab('matches')}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8">
        {activeTab === 'standings' ? (
          <StandingsTable
            teams={liveStandingsTeams}
            matches={leagueMatches}
            brand={brand}
            t={t}
            lang={lang}
            isDark={isDark}
            selectedLeague={selectedLeague}
            setSelectedLeague={setSelectedLeague}
            leagues={INITIAL_LEAGUES}
            selectedSeason={selectedSeason}
            setSelectedSeason={setSelectedSeason}
            seasons={SEASONS}
            selectedRound={selectedRound}
            setSelectedRound={setSelectedRound}
            rounds={ROUNDS}
            roundOnly={roundOnly}
            setRoundOnly={setRoundOnly}
            onShare={() => setIsShareOpen(true)}
            onSelectTeam={handleSelectTeam}
          />
        ) : activeTab === 'matches' ? (
          <MatchesView
            matches={leagueMatches}
            teams={fullStandingsTeams}
            t={t}
            lang={lang}
            onQuickScore={handleQuickScore}
            onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
            onSelectTeam={handleSelectTeam}
            onOpenLineup={handleOpenMatchLineup}
            isAdmin={isAdmin}
          />
        ) : activeTab === 'lineups' ? (
          <LineupsView
            matches={leagueMatches}
            teams={fullStandingsTeams}
            t={t}
            lang={lang}
            isAdmin={isAdmin}
            selectedMatchId={selectedLineupMatchId}
            setSelectedMatchId={setSelectedLineupMatchId}
            onUpdateMatchLineup={(matchId, updatedLineups, updatedSubs) => {
              setMatches((prev) => {
                const updated = prev.map((m) =>
                  m.id === matchId
                    ? { ...m, lineups: updatedLineups, substitutions: updatedSubs }
                    : m
                );
                broadcastUpdate(updated, teamsRef.current, brandRef.current);
                return updated;
              });
            }}
          />
        ) : activeTab === 'news' ? (
          <NewsView news={news} t={t} lang={lang} />
        ) : activeTab === 'developer' ? (
          <DeveloperView
            t={t}
            brand={brand}
            setBrand={(newBrand) => {
              setBrand((prev) => {
                const resolved = typeof newBrand === 'function' ? newBrand(prev) : newBrand;
                broadcastUpdate(matchesRef.current, teamsRef.current, resolved);
                return resolved;
              });
            }}
            isAdmin={isAdmin}
          />
        ) : (
          <RostersView
            teams={fullStandingsTeams}
            matches={leagueMatches}
            t={t}
            lang={lang}
            selectedTeamId={selectedRosterTeamId}
            setSelectedTeamId={setSelectedRosterTeamId}
            rosterFocusNonce={rosterFocusNonce}
          />
        )}
      </main>

      {/* Modals */}
      <OfficialAuthModal
        isOpen={isAdminRoute && !isAdmin}
        isDatabaseConnected={isDatabaseConnected}
        onOpenDatabaseSettings={() => setIsDbSettingsOpen(true)}
        onCloseToPublic={exitAdminRouteToPublic}
        onAuthSuccess={async (user) => {
          setAdminUser(user);
          exitAdminRouteToPublic();
          // Seed Supabase automatically if tables are empty after admin signs in
          const client = getSupabase();
          if (client) {
            try {
              const cloudData = await fetchLeagueState(client);
              if (!cloudData.teams || !cloudData.matches) {
                await syncAllToSupabase(client, { teams, matches, brand });
              } else {
                setTeams(cloudData.teams);
                setMatches(cloudData.matches);
                if (cloudData.brand && Object.keys(cloudData.brand).length > 0) {
                  setBrand((prev) => ({ ...prev, ...cloudData.brand }));
                }
                if (Array.isArray(cloudData.news)) setNews(cloudData.news);
              }
            } catch (err) {
              console.warn('Auto-seed/fetch on admin login:', err?.message);
            }
          }
          setIsScorekeeperOpen(true);
        }}
      />

      <ScorekeeperModal
        isOpen={isScorekeeperOpen && isAdmin}
        onClose={() => setIsScorekeeperOpen(false)}
        matches={matches}
        setMatches={(newMatches) => {
          setMatches((prev) => {
            const resolved = typeof newMatches === 'function' ? newMatches(prev) : newMatches;
            broadcastUpdate(resolved, teamsRef.current, brandRef.current);
            return resolved;
          });
        }}
        teams={teams}
        setTeams={(newTeams) => {
          setTeams((prev) => {
            const resolved = typeof newTeams === 'function' ? newTeams(prev) : newTeams;
            broadcastUpdate(matchesRef.current, resolved, brandRef.current);
            return resolved;
          });
        }}
        brand={brand}
        setBrand={(newBrand) => {
          setBrand((prev) => {
            const resolved = typeof newBrand === 'function' ? newBrand(prev) : newBrand;
            broadcastUpdate(matchesRef.current, teamsRef.current, resolved);
            return resolved;
          });
        }}
        news={news}
        setNews={(newNews) => {
          setNews((prev) => {
            const resolved = typeof newNews === 'function' ? newNews(prev) : newNews;
            broadcastUpdate(matchesRef.current, teamsRef.current, brandRef.current, resolved);
            return resolved;
          });
        }}
        onFinishMatch={handleFinishMatch}
        onDeleteMatch={handleDeleteMatch}
        onDeleteTeam={handleDeleteTeam}
        onResetData={handleResetData}
        adminEmail={adminUser?.email}
        onLogoutAdmin={handleLogoutAdmin}
        syncStatus={syncStatus}
        syncError={syncError}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        t={t}
      />

      <DatabaseSettingsModal
        isOpen={isDbSettingsOpen && (isAdmin || isAdminRoute)}
        onClose={() => setIsDbSettingsOpen(false)}
        isConnected={isDatabaseConnected}
        isAdmin={isAdmin}
        teams={teams}
        matches={matches}
        brand={brand}
        onSyncedFromCloud={(cloudData) => {
          if (cloudData.teams) setTeams(cloudData.teams);
          if (cloudData.matches) setMatches(cloudData.matches);
          if (cloudData.brand && Object.keys(cloudData.brand).length > 0) {
            setBrand((prev) => ({ ...prev, ...cloudData.brand }));
          }
          if (Array.isArray(cloudData.news)) setNews(cloudData.news);
        }}
        onConfigUpdated={() => {
          const config = getSupabaseConfig();
          setIsDatabaseConnected(config.isConfigured);
          setDbConfigVersion((v) => v + 1);
        }}
      />

      {/* Footer (extra bottom padding on mobile so MobileBottomNav never covers it; zero admin links for fans) */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 pb-24 sm:pb-6 mt-8 sm:mt-12 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            © {new Date().getFullYear()} {t.leagueSubtitleDefault}
            {isAdmin && (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-2.5">
                Admin Authenticated (
                <button
                  onClick={handleLogoutAdmin}
                  className="underline hover:text-rose-600 cursor-pointer"
                >
                  Sign Out
                </button>
                )
              </span>
            )}
          </div>
          <div className="font-semibold text-slate-500 dark:text-slate-400">
            Official Portal • <span className="text-blue-600 dark:text-blue-400 font-bold">ethiofightnight.pro.et</span>
          </div>
        </div>
      </footer>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        t={t}
        isLiveMatchActive={isLiveMatchActive}
        isAdmin={isAdmin}
        onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
      />

    </div>
  );
}
