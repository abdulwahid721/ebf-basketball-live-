import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StandingsTable from './components/StandingsTable';
import MatchesView from './components/MatchesView';
import ScorekeeperModal from './components/ScorekeeperModal';
import ShareModal from './components/ShareModal';
import {
  INITIAL_LEAGUES,
  SEASONS,
  ROUNDS,
  INITIAL_TEAMS,
  INITIAL_MATCHES,
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('standings');
  const [selectedLeague, setSelectedLeague] = useState(INITIAL_LEAGUES[0]);
  const [selectedSeason, setSelectedSeason] = useState(SEASONS[0]);
  const [selectedRound, setSelectedRound] = useState(ROUNDS[4]); // Round 5 ACTIVE
  const [roundOnly, setRoundOnly] = useState(false);

  // Persistent state with localStorage fallback
  const [teams, setTeams] = useState(() => {
    const saved = localStorage.getItem('ebf_teams_v1');
    return saved ? JSON.parse(saved) : INITIAL_TEAMS;
  });

  const [matches, setMatches] = useState(() => {
    const saved = localStorage.getItem('ebf_matches_v1');
    return saved ? JSON.parse(saved) : INITIAL_MATCHES;
  });

  useEffect(() => {
    localStorage.setItem('ebf_teams_v1', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('ebf_matches_v1', JSON.stringify(matches));
  }, [matches]);

  const [isScorekeeperOpen, setIsScorekeeperOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const isLiveMatchActive = matches.some((m) => m.status === 'LIVE');

  // Quick Score Handler
  const handleQuickScore = (matchId, side, amount) => {
    setMatches((prev) =>
      prev.map((m) => {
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
      })
    );
  };

  // When a match is marked finished, update FIBA Standings:
  // Win = 2 PTS, Loss = 1 PT
  const handleFinishMatch = (matchId) => {
    const match = matches.find((m) => m.id === matchId);
    if (!match || match.status === 'FINISHED') return;

    const isHomeWinner = match.homeScore > match.awayScore;
    const winnerId = isHomeWinner ? match.homeTeamId : match.awayTeamId;
    const loserId = isHomeWinner ? match.awayTeamId : match.homeTeamId;

    const winnerScore = Math.max(match.homeScore, match.awayScore);
    const loserScore = Math.min(match.homeScore, match.awayScore);

    // Update match status
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: 'FINISHED' } : m))
    );

    // Update teams standings table
    setTeams((prev) =>
      prev.map((team) => {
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
      })
    );
  };

  const handleResetData = () => {
    localStorage.removeItem('ebf_teams_v1');
    localStorage.removeItem('ebf_matches_v1');
    setTeams(INITIAL_TEAMS);
    setMatches(INITIAL_MATCHES);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
        isLiveMatchActive={isLiveMatchActive}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'standings' ? (
          <StandingsTable
            teams={teams}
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
        ) : (
          <MatchesView
            matches={matches}
            teams={teams}
            onQuickScore={handleQuickScore}
            onOpenScorekeeper={() => setIsScorekeeperOpen(true)}
          />
        )}
      </main>

      {/* Modals */}
      <ScorekeeperModal
        isOpen={isScorekeeperOpen}
        onClose={() => setIsScorekeeperOpen(false)}
        matches={matches}
        setMatches={setMatches}
        teams={teams}
        setTeams={setTeams}
        onFinishMatch={handleFinishMatch}
        onResetData={handleResetData}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        selectedRound={selectedRound}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>© {new Date().getFullYear()} Ethiopian Basketball Federation (EBF) • Live Portal</div>
          <div className="font-semibold text-slate-500">
            Powered by Antigravity • Ready for <span className="text-blue-600 font-bold">ethiofightnight.pro.et</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
