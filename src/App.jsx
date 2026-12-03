import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StandingsTable from './components/StandingsTable';
import MatchesView from './components/MatchesView';
import RostersView from './components/RostersView';
import ScorekeeperModal from './components/ScorekeeperModal';
import ShareModal from './components/ShareModal';
import DatabaseSettingsModal from './components/DatabaseSettingsModal';
import AdminLoginModal from './components/AdminLoginModal';
import MobileBottomNav from './components/MobileBottomNav';
import {
  INITIAL_LEAGUES,
  SEASONS,
  ROUNDS,
  INITIAL_TEAMS,
  INITIAL_MATCHES,
} from './data/mockData';
import { getSupabase, getSupabaseConfig } from './services/supabaseClient';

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

  // Persistent state with localStorage fallback
  const [brand, setBrand] = useState(() => {
    try {
      const saved = localStorage.getItem('ebf_brand_v1');
      return saved ? { ...DEFAULT_BRAND, ...JSON.parse(saved) } : DEFAULT_BRAND;
    } catch {
      return DEFAULT_BRAND;
    }
  });

  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('ebf_teams_v1');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  const [matches, setMatches] = useState(() => {
    const saved = localStorage.getItem('ebf_matches_v1');
    return saved ? JSON.parse(saved) : INITIAL_MATCHES;
  });

  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false);
  const [isScorekeeperOpen, setIsScorekeeperOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDbSettingsOpen, setIsDbSettingsOpen] = useState(false);
  
  // Admin / Official Scorekeeper Access Gate
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const storedPin = localStorage.getItem('ebf_custom_pin') || '1234';
      if (urlParams.get('admin') === 'true' || urlParams.get('pin') === storedPin) {
        return true;
      }
      return localStorage.getItem('ebf_admin_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  const handleLogoutAdmin = () => {
    localStorage.removeItem('ebf_admin_logged_in');
    setIsAdmin(false);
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
    localStorage.setItem('ebf_matches_v1', JSON.stringify(matches));
  }, [matches]);

  // Real-time Supabase Subscription
  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setIsDatabaseConnected(false);
      return;
    }

    setIsDatabaseConnected(true);

    // Channel for real-time live score & branding broadcast across all devices
    const channel = client.channel('ebf_basketball_live', {
      config: { broadcast: { self: false } },
    });

    channel
      .on('broadcast', { event: 'score_update' }, (msg) => {
        const data = msg?.payload || msg;
        if (data?.matches) {
          setMatches(data.matches);
        }
        if (data?.teams) {
          setTeams(data.teams);
        }
        if (data?.brand) {
          setBrand(data.brand);
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsDatabaseConnected(true);
        }
      });

    return () => {
      client.removeChannel(channel);
    };
  }, []);

  // Broadcast state change to Supabase if connected
  const broadcastUpdate = (updatedMatches, updatedTeams, updatedBrand = brand) => {
    const client = getSupabase();
    if (client) {
      const channel = client.channel('ebf_basketball_live');
      channel.send({
        type: 'broadcast',
        event: 'score_update',
        payload: { matches: updatedMatches, teams: updatedTeams, brand: updatedBrand },
      });
    }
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
      broadcastUpdate(updated, teams);
      return updated;
    });
  };

  // When a match is marked finished, update FIBA Standings (Win = 2 PTS, Loss = 1 PT)
  const handleFinishMatch = (matchId) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match || match.status === 'FINISHED') return;

    const isHomeWinner = match.homeScore > match.awayScore;
    const winnerId = isHomeWinner ? match.homeTeamId : match.awayTeamId;
    const loserId = isHomeWinner ? match.awayTeamId : match.homeTeamId;

    const winnerScore = Math.max(match.homeScore, match.awayScore);
    const loserScore = Math.min(match.homeScore, match.awayScore);

    const updatedMatches = matches.map((m) =>
      m.id === matchId ? { ...m, status: 'FINISHED' } : m
    );

    const updatedTeams = teams.map((team) => {
      if (team.id === winnerId) {
        const newGP = team.gp + 1;
        const newW = team.w + 1;
        const newPF = team.pf + winnerScore;
        const newPA = team.pa + loserScore;
        const newPD = newPF - newPA;
        const newForm = ['W', ...team.form.slice(0, 3)];
        const newPTS = newW * 2 + team.l * 1;
        return {
          ...team,
          gp: newGP,
          w: newW,
          pf: newPF,
          pa: newPA,
          pd: newPD,
          form: newForm,
          pts: newPTS,
        };
      } else if (team.id === loserId) {
        const newGP = team.gp + 1;
        const newL = team.l + 1;
        const newPF = team.pf + loserScore;
        const newPA = team.pa + winnerScore;
        const newPD = newPF - newPA;
        const newForm = ['L', ...team.form.slice(0, 3)];
        const newPTS = team.w * 2 + newL * 1;
        return {
          ...team,
          gp: newGP,
          l: newL,
          pf: newPF,
          pa: newPA,
          pd: newPD,
          form: newForm,
          pts: newPTS,
        };
      }
      return team;
    });

    setMatches(updatedMatches);
    setTeams(updatedTeams);
    broadcastUpdate(updatedMatches, updatedTeams);
  };

  const handleResetData = () => {
    localStorage.removeItem('ebf_teams_v1');
    localStorage.removeItem('ebf_matches_v1');
    localStorage.removeItem('ebf_brand_v1');
    setTeams(INITIAL_TEAMS);
    setMatches(INITIAL_MATCHES);
    setBrand(DEFAULT_BRAND);
    broadcastUpdate(INITIAL_MATCHES, INITIAL_TEAMS, DEFAULT_BRAND);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        brand={brand}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
        onLogoutAdmin={handleLogoutAdmin}
        onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
        onOpenDatabaseSettings={() => setIsDbSettingsOpen(true)}
        isLiveMatchActive={isLiveMatchActive}
        isDatabaseConnected={isDatabaseConnected}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8">
        {activeTab === 'standings' ? (
          <StandingsTable
            teams={teams}
            brand={brand}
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
          />
        ) : activeTab === 'matches' ? (
          <MatchesView
            matches={matches}
            teams={teams}
            onQuickScore={handleQuickScore}
            onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
            isAdmin={isAdmin}
          />
        ) : (
          <RostersView teams={teams} />
        )}
      </main>

      {/* Modals */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onLoginSuccess={() => setIsAdmin(true)}
      />

      <ScorekeeperModal
        isOpen={isScorekeeperOpen}
        onClose={() => setIsScorekeeperOpen(false)}
        matches={matches}
        setMatches={(newMatches) => {
          const resolved = typeof newMatches === 'function' ? newMatches(matches) : newMatches;
          setMatches(resolved);
          broadcastUpdate(resolved, teams, brand);
        }}
        teams={teams}
        setTeams={(newTeams) => {
          const resolved = typeof newTeams === 'function' ? newTeams(teams) : newTeams;
          setTeams(resolved);
          broadcastUpdate(matches, resolved, brand);
        }}
        brand={brand}
        setBrand={(newBrand) => {
          const resolved = typeof newBrand === 'function' ? newBrand(brand) : newBrand;
          setBrand(resolved);
          broadcastUpdate(matches, teams, resolved);
        }}
        onFinishMatch={handleFinishMatch}
        onResetData={handleResetData}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        selectedRound={selectedRound}
      />

      <DatabaseSettingsModal
        isOpen={isDbSettingsOpen}
        onClose={() => setIsDbSettingsOpen(false)}
        isConnected={isDatabaseConnected}
        onConfigUpdated={() => {
          const config = getSupabaseConfig();
          setIsDatabaseConnected(config.isConfigured);
        }}
      />

      {/* Footer (extra bottom padding on mobile so MobileBottomNav never covers it) */}
      <footer className="border-t border-slate-200 bg-white py-6 pb-24 sm:pb-6 mt-8 sm:mt-12 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            © {new Date().getFullYear()} Ethiopian Basketball Federation (EBF) • Live Portal
            {!isAdmin ? (
              <button
                onClick={() => setIsAdminLoginOpen(true)}
                className="hover:text-slate-600 transition-colors ml-2.5 underline decoration-slate-300"
              >
                Official Scorekeeper Login
              </button>
            ) : (
              <span className="text-emerald-600 font-bold ml-2.5">
                Scorekeeper Mode Active (
                <button
                  onClick={handleLogoutAdmin}
                  className="underline hover:text-rose-600 cursor-pointer"
                >
                  Exit
                </button>
                )
              </span>
            )}
          </div>
          <div className="font-semibold text-slate-500">
            Powered by Antigravity • Live at <span className="text-blue-600 font-bold">ethiofightnight.pro.et</span>
          </div>
        </div>
      </footer>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isLiveMatchActive={isLiveMatchActive}
        isAdmin={isAdmin}
        onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
      />

    </div>
  );
}
