import React, { useState } from 'react';
import {
  X,
  RotateCcw,
  CheckCircle,
  Upload,
  Image as ImageIcon,
  Activity,
  ShieldCheck,
  LogOut,
  AlertCircle,
  Check,
  Plus,
  MapPin,
  Clock,
  Trash2,
  Users,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import ClubLogo from './ClubLogo';
import TeamsPlayersAdminTab from './admin/TeamsPlayersAdminTab';
import { NewsAdminTab } from './admin/NewsAdminTab';
import { resizeImageFile } from '../utils/imageResize';

const QUICK_VENUES = [
  'Addis Ababa Stadium Hall',
  'Addis Ababa Youth Center Stadium',
  'Hawassa International Gymnasium',
  'Abebe Bikila Stadium Hall',
  'Dire Dawa Sports Complex',
  'Gambella Stadium Court',
  'Sheger Sports Complex',
  'Harar Jugol Arena',
];

export default function ScorekeeperModal({
  isOpen,
  onClose,
  matches,
  setMatches,
  teams,
  setTeams,
  brand,
  setBrand,
  news,
  setNews,
  onFinishMatch,
  onDeleteMatch,
  onDeleteTeam,
  onResetData,
  adminEmail,
  onLogoutAdmin,
  syncStatus = 'idle',
  syncError = '',
}) {
  if (!isOpen) return null;

  const [adminTab, setAdminTab] = useState('matches'); // 'matches' | 'teams' | 'branding'
  const [statPlayerId, setStatPlayerId] = useState('');
  const [statPts, setStatPts] = useState('0');
  const [statReb, setStatReb] = useState('0');
  const [statAst, setStatAst] = useState('0');
  const [statStl, setStatStl] = useState('0');
  const [matchFilter, setMatchFilter] = useState('ALL');
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id || '');
  const [showAddMatchForm, setShowAddMatchForm] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Add New Match form state
  const [newHomeId, setNewHomeId] = useState(teams[0]?.id || 'gambella');
  const [newAwayId, setNewAwayId] = useState(teams[1]?.id || 'sheger');
  const [newVenue, setNewVenue] = useState('Addis Ababa Stadium Hall');
  const [newMatchDay, setNewMatchDay] = useState('Thu, Dec 3, 2026');
  const [newTime, setNewTime] = useState('6:00 PM EAT');
  const [newRound, setNewRound] = useState(5);
  const [newStatus, setNewStatus] = useState('UPCOMING');

  const activeMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const home = teams.find((t) => t.id === activeMatch?.homeTeamId);
  const away = teams.find((t) => t.id === activeMatch?.awayTeamId);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 3000);
  };

  const updateScore = (side, amount) => {
    if (!activeMatch) return;
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== activeMatch.id) return m;
        const newHome = side === 'home' ? Math.max(0, m.homeScore + amount) : m.homeScore;
        const newAway = side === 'away' ? Math.max(0, m.awayScore + amount) : m.awayScore;

        const qIndex = m.quarter === 'Q1' ? 0 : m.quarter === 'Q2' ? 1 : m.quarter === 'Q3' ? 2 : 3;
        const newQuarters = { ...(m.quarters || { home: [0, 0, 0, 0], away: [0, 0, 0, 0] }) };
        newQuarters[side] = [...(newQuarters[side] || [0, 0, 0, 0])];
        newQuarters[side][qIndex] = Math.max(0, (newQuarters[side][qIndex] || 0) + amount);

        return {
          ...m,
          homeScore: newHome,
          awayScore: newAway,
          quarters: newQuarters,
        };
      })
    );

    if (amount >= 3) {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    }
  };

  const updateActiveMatchField = (field, value) => {
    if (!activeMatch) return;
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== activeMatch.id) return m;
        const updated = { ...m, [field]: value };
        if (field === 'status' && value === 'LIVE' && !updated.quarters) {
          updated.quarter = updated.quarter || 'Q1';
          updated.timeRemaining = updated.timeRemaining || '10:00';
          updated.quarters = { home: [0, 0, 0, 0], away: [0, 0, 0, 0] };
        }
        return updated;
      })
    );
  };

  const handleCreateMatch = (e) => {
    e.preventDefault();
    if (newHomeId === newAwayId) {
      showFeedback('error', 'Home and Away teams must be different.');
      return;
    }
    if (!newVenue.trim()) {
      showFeedback('error', 'Please enter a match venue / place.');
      return;
    }

    const newMatch = {
      id: `m-${Date.now()}`,
      round: Number(newRound) || 5,
      status: newStatus,
      quarter: newStatus === 'LIVE' ? 'Q1' : undefined,
      timeRemaining: newStatus === 'LIVE' ? '10:00' : undefined,
      matchDay: newMatchDay.trim() || 'Match Day',
      time: newTime.trim() || '6:00 PM EAT',
      venue: newVenue.trim(),
      homeTeamId: newHomeId,
      awayTeamId: newAwayId,
      homeScore: 0,
      awayScore: 0,
      quarters: newStatus !== 'UPCOMING' ? { home: [0, 0, 0, 0], away: [0, 0, 0, 0] } : undefined,
    };

    setMatches((prev) => [newMatch, ...prev]);
    setSelectedMatchId(newMatch.id);
    setShowAddMatchForm(false);
    showFeedback('success', 'New match created and synced!');
  };

  const handleDeleteActiveMatch = () => {
    if (!activeMatch) return;
    if (matches.length <= 1) {
      showFeedback('error', 'At least 1 match must remain in the list.');
      return;
    }
    const deletedId = activeMatch.id;
    const remaining = matches.filter((m) => m.id !== deletedId);
    onDeleteMatch?.(deletedId);
    setSelectedMatchId(remaining[0]?.id || '');
    showFeedback('success', 'Match removed.');
  };

  const handleFinish = () => {
    if (!activeMatch) return;
    onFinishMatch(activeMatch.id);
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
  };

  const handleLeagueLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 256);
      setBrand((prev) => ({ ...prev, logoUrl: dataUrl }));
      showFeedback('success', 'Main league logo updated!');
    } catch (err) {
      showFeedback('error', err.message || 'Could not upload logo.');
    }
    e.target.value = '';
  };

  const handleTeamLogoUpload = async (teamId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 160);
      setTeams((prev) =>
        prev.map((t) => (t.id === teamId ? { ...t, logoUrl: dataUrl } : t))
      );
      showFeedback('success', 'Club logo updated!');
    } catch (err) {
      showFeedback('error', err.message || 'Could not upload club logo.');
    }
    e.target.value = '';
  };

  const updateTeamField = (teamId, field, value) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, [field]: value } : t))
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                EBF Admin &amp; Scorekeeper Panel
              </h2>
              {syncStatus === 'saving' && (
                <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold">
                  Saving...
                </span>
              )}
              {syncStatus === 'saved' && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  Saved to Cloud ✓
                </span>
              )}
              {syncStatus === 'error' && (
                <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                  Sync Error
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Add matches, edit venues &amp; live scores, or customize club &amp; league logos
            </p>
            {syncStatus === 'error' && syncError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold mt-1">
                {syncError}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Mode Switcher Tabs */}
        <div className="mt-4 flex space-x-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setAdminTab('matches')}
            className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'matches'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Matches</span>
          </button>
          <button
            onClick={() => setAdminTab('teams')}
            className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'teams'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Teams &amp; Players</span>
          </button>
          <button
            onClick={() => setAdminTab('branding')}
            className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'branding'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>EBF Logo</span>
          </button>
          <button
            onClick={() => setAdminTab('news')}
            className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'news'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>News</span>
          </button>
        </div>

        {/* Toast Feedback */}
        {feedback && (
          <div
            className={`mt-4 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {adminTab === 'matches' ? (
          <>
            {/* Match Selector + Add New Match Toggle */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Select Match to Manage ({matches.length})
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddMatchForm((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{showAddMatchForm ? 'Close Form' : 'Add Match'}</span>
                </button>
              </div>

              {/* Add New Match Form */}
              {showAddMatchForm && (
                <form
                  onSubmit={handleCreateMatch}
                  className="mb-4 p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700 space-y-3 animate-fadeIn"
                >
                  <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    Schedule / Create New Match
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Home Team</label>
                      <select
                        value={newHomeId}
                        onChange={(e) => setNewHomeId(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Away Team</label>
                      <select
                        value={newAwayId}
                        onChange={(e) => setNewAwayId(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
                      Match Place / Venue
                    </label>
                    <input
                      type="text"
                      list="ebf-venues"
                      placeholder="e.g. Addis Ababa Stadium Hall"
                      value={newVenue}
                      onChange={(e) => setNewVenue(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Match Day</label>
                      <input
                        type="text"
                        placeholder="Thu, Dec 3, 2026"
                        value={newMatchDay}
                        onChange={(e) => setNewMatchDay(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Exact Time</label>
                      <input
                        type="text"
                        placeholder="6:00 PM EAT"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Round</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={newRound}
                        onChange={(e) => setNewRound(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Status</label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        <option value="UPCOMING">UPCOMING</option>
                        <option value="LIVE">LIVE</option>
                        <option value="FINISHED">FINISHED</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    Create Match
                  </button>
                </form>
              )}

              <datalist id="ebf-venues">
                {QUICK_VENUES.map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>

              <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-2.5 overflow-x-auto no-scrollbar">
                {['ALL', 'LIVE', 'FINISHED', 'UPCOMING'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setMatchFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
                      matchFilter === f
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                    }`}
                  >
                    {f} ({f === 'ALL' ? matches.length : matches.filter((m) => m.status === f).length})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-0.5">
                {matches
                  .filter((m) => matchFilter === 'ALL' || m.status === matchFilter)
                  .map((m) => {
                  const h = teams.find((t) => t.id === m.homeTeamId);
                  const a = teams.find((t) => t.id === m.awayTeamId);
                  const isSelected = m.id === activeMatch?.id;

                  return (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMatchId(m.id)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 ring-2 ring-blue-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 min-w-0 pr-2">
                        <div>{h?.shortName || '?'} vs {a?.shortName || '?'} <span className="text-[10px] text-slate-400 font-semibold">• R{m.round || 5}</span></div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5 truncate">
                          {m.homeScore} - {m.awayScore} • {m.venue}
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                          m.status === 'LIVE'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : m.status === 'FINISHED'
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            : 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {m.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeMatch && (
              <div className="mt-6 space-y-5">
                {/* Live Scoreboard Controller */}
                <div className="bg-slate-900 dark:bg-slate-950 rounded-2xl p-5 sm:p-6 text-white text-center shadow-inner border border-slate-800">
                  <div className="flex items-center justify-center space-x-3 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                    <span>{activeMatch.status}</span>
                    <span>•</span>
                    <span>{activeMatch.quarter || 'Q1'}</span>
                    <span>•</span>
                    <span>{activeMatch.timeRemaining || '10:00'}</span>
                  </div>

                  <div className="grid grid-cols-3 items-center">
                    {/* Home */}
                    <div className="flex flex-col items-center">
                      <ClubLogo teamId={home?.id} logoUrl={home?.logoUrl} size="md" className="mb-2" />
                      <div className="text-sm sm:text-base font-extrabold truncate max-w-[130px] sm:max-w-[150px]">{home?.name}</div>
                      <div className="text-4xl sm:text-6xl font-black text-amber-400 mt-1">
                        {activeMatch.homeScore}
                      </div>
                      <div className="flex justify-center space-x-1 sm:space-x-1.5 mt-4">
                        <button onClick={() => updateScore('home', 1)} className="px-2 sm:px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700">+1</button>
                        <button onClick={() => updateScore('home', 2)} className="px-2 sm:px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700">+2</button>
                        <button onClick={() => updateScore('home', 3)} className="px-2 sm:px-2.5 py-1 bg-amber-500 hover:bg-amber-600 rounded-lg text-xs font-bold text-slate-950">+3</button>
                        <button onClick={() => updateScore('home', -1)} className="px-2 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-bold text-rose-300">-1</button>
                      </div>
                    </div>

                    <div className="text-2xl font-light text-slate-600">VS</div>

                    {/* Away */}
                    <div className="flex flex-col items-center">
                      <ClubLogo teamId={away?.id} logoUrl={away?.logoUrl} size="md" className="mb-2" />
                      <div className="text-sm sm:text-base font-extrabold truncate max-w-[130px] sm:max-w-[150px]">{away?.name}</div>
                      <div className="text-4xl sm:text-6xl font-black text-amber-400 mt-1">
                        {activeMatch.awayScore}
                      </div>
                      <div className="flex justify-center space-x-1 sm:space-x-1.5 mt-4">
                        <button onClick={() => updateScore('away', 1)} className="px-2 sm:px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700">+1</button>
                        <button onClick={() => updateScore('away', 2)} className="px-2 sm:px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700">+2</button>
                        <button onClick={() => updateScore('away', 3)} className="px-2 sm:px-2.5 py-1 bg-amber-500 hover:bg-amber-600 rounded-lg text-xs font-bold text-slate-950">+3</button>
                        <button onClick={() => updateScore('away', -1)} className="px-2 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-bold text-rose-300">-1</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Edit Match Venue / Place, Time, Teams & Top Scorer */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Edit Match Details, Place &amp; Top Scorer</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Home Team</label>
                      <select
                        value={activeMatch.homeTeamId}
                        onChange={(e) => updateActiveMatchField('homeTeamId', e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Away Team</label>
                      <select
                        value={activeMatch.awayTeamId}
                        onChange={(e) => updateActiveMatchField('awayTeamId', e.target.value)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Round</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={activeMatch.round || 5}
                        onChange={(e) => updateActiveMatchField('round', Number(e.target.value) || 5)}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                        Place / Stadium Venue
                      </label>
                      <input
                        type="text"
                        list="ebf-venues"
                        value={activeMatch.venue || ''}
                        onChange={(e) => updateActiveMatchField('venue', e.target.value)}
                        placeholder="Enter stadium or city..."
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Match Day
                        </label>
                        <input
                          type="text"
                          value={activeMatch.matchDay || ''}
                          onChange={(e) => updateActiveMatchField('matchDay', e.target.value)}
                          placeholder="Thu, Dec 3, 2026"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                          Exact Time
                        </label>
                        <input
                          type="text"
                          value={activeMatch.time || ''}
                          onChange={(e) => updateActiveMatchField('time', e.target.value)}
                          placeholder="6:00 PM EAT"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>Game Clock</span>
                        </label>
                        <input
                          type="text"
                          value={activeMatch.timeRemaining || ''}
                          onChange={(e) => updateActiveMatchField('timeRemaining', e.target.value)}
                          placeholder="10:00"
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Top Scorer Editor + Quick-Pick Players (hidden for UPCOMING matches) */}
                  {activeMatch.status !== 'UPCOMING' && (
                    <div className="pt-1 space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        <span>Match Top Scorer</span>
                      </label>
                      <input
                        type="text"
                        value={activeMatch.topScorer || ''}
                        onChange={(e) => updateActiveMatchField('topScorer', e.target.value)}
                        placeholder="e.g. Ochalla Cham (26 pts)"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      {((home?.roster?.length || 0) > 0 || (away?.roster?.length || 0) > 0) && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {[...(home?.roster || []), ...(away?.roster || [])].map((pl) => (
                            <button
                              key={pl.id}
                              type="button"
                              onClick={() => {
                              const entry = `${pl.name} (${Math.round(pl.ppg)} pts)`;
                              const current = (activeMatch.topScorer || '').trim();
                              const nextVal = current ? `${current}, ${entry}` : entry;
                              updateActiveMatchField('topScorer', nextVal);
                            }}
                              className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-[10px] font-semibold text-slate-600 dark:text-slate-300"
                            >
                              + {pl.name}
                            </button>
                          ))}
                        </div>
                      )}
                      </div>
                    )}

                    {/* Record Player Stats (Updates League Leaders PPG/RPG/APG/SPG) */}
                    {((home?.roster?.length || 0) > 0 || (away?.roster?.length || 0) > 0) && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
                        <label className="block text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                          Record Player Stats (PPG / RPG / APG / SPG)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                          <select
                            value={statPlayerId}
                            onChange={(e) => {
                              const pid = e.target.value;
                              setStatPlayerId(pid);
                              const all = teams.flatMap((tm) => tm.roster || []);
                              const found = all.find((p) => p.id === pid);
                              if (found) {
                                setStatPts(String(found.ppg ?? 0));
                                setStatReb(String(found.rpg ?? 0));
                                setStatAst(String(found.apg ?? 0));
                                setStatStl(String(found.spg ?? 0));
                              }
                            }}
                            className="col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                          >
                            <option value="">Select Player...</option>
                            {(home?.roster || []).map((p) => (
                              <option key={p.id} value={p.id}>{home.shortName}: #{p.num} {p.name}</option>
                            ))}
                            {(away?.roster || []).map((p) => (
                              <option key={p.id} value={p.id}>{away.shortName}: #{p.num} {p.name}</option>
                            ))}
                            {teams
                              .filter((tm) => tm.id !== home?.id && tm.id !== away?.id && (tm.roster || []).length > 0)
                              .map((tm) =>
                                (tm.roster || []).map((p) => (
                                  <option key={p.id} value={p.id}>{tm.shortName}: #{p.num} {p.name}</option>
                                ))
                              )}
                          </select>
                          <input type="number" step="0.1" placeholder="PPG" value={statPts} onChange={(e) => setStatPts(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-center" title="PPG" />
                          <input type="number" step="0.1" placeholder="RPG" value={statReb} onChange={(e) => setStatReb(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-center" title="RPG" />
                          <input type="number" step="0.1" placeholder="APG" value={statAst} onChange={(e) => setStatAst(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-center" title="APG" />
                          <div className="flex gap-1">
                            <input type="number" step="0.1" placeholder="SPG" value={statStl} onChange={(e) => setStatStl(e.target.value)} className="w-1/2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-center" title="SPG" />
                            <button
                              type="button"
                              onClick={() => {
                                if (!statPlayerId) return;
                                setTeams((prev) =>
                                  prev.map((tm) => ({
                                    ...tm,
                                    roster: (tm.roster || []).map((p) =>
                                      p.id === statPlayerId
                                        ? {
                                            ...p,
                                            ppg: Number(statPts) || 0,
                                            rpg: Number(statReb) || 0,
                                            apg: Number(statAst) || 0,
                                            spg: Number(statStl) || 0,
                                          }
                                        : p
                                    ),
                                  }))
                                );
                                showFeedback('success', 'Player stats updated!');
                              }}
                              className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[11px] font-bold"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                </div>

                {/* Quarter & Status Quick Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Quarter</label>
                    <div className="flex space-x-1">
                      {['Q1', 'Q2', 'Q3', 'Q4', 'OT'].map((q) => (
                        <button
                          key={q}
                          onClick={() => updateActiveMatchField('quarter', q)}
                          className={`flex-1 py-1.5 text-xs font-bold rounded-lg border ${
                            activeMatch.quarter === q
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">Match Status</label>
                    <div className="flex space-x-1">
                      {['UPCOMING', 'LIVE', 'FINISHED'].map((st) => (
                        <button
                          key={st}
                          onClick={() => updateActiveMatchField('status', st)}
                          className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border ${
                            activeMatch.status === st
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={handleFinish}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Finish &amp; Update Standings</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDeleteActiveMatch}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors"
                      title="Delete selected match"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>

                    <button
                      onClick={() => {
                        onResetData();
                        showFeedback('success', 'All scores, logos & standings reset to defaults.');
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition-colors"
                      title="Reset sample data back to original defaults"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : adminTab === 'teams' ? (
          <TeamsPlayersAdminTab
            teams={teams}
            setTeams={setTeams}
            onDeleteTeam={onDeleteTeam}
            showFeedback={showFeedback}
          />
        ) : adminTab === 'news' ? (
          <div className="mt-5">
            <NewsAdminTab news={news} setNews={setNews} showFeedback={showFeedback} />
          </div>
        ) : (
          /* Logos & Branding Tab */
          <div className="mt-5 space-y-6">
            
            {/* Main League Logo & Titles */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Main League Logo &amp; Titles
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setBrand({
                      logoUrl: '/ebf-logo.jpg',
                      title: 'EBF League Standings',
                      subtitle: 'Ethiopian Basketball Federation',
                      navTitle: 'EBF BASKETBALL',
                    });
                    showFeedback('success', 'Main league branding reset to default.');
                  }}
                  className="text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Default</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0 shadow-sm flex items-center justify-center">
                  <img
                    src={brand?.logoUrl || '/ebf-logo.jpg'}
                    alt="League Logo Preview"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Logo Image</span>
                      <input type="file" accept="image/*" onChange={handleLeagueLogoUpload} className="hidden" />
                    </label>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">or paste image URL below</span>
                  </div>

                  <input
                    type="url"
                    placeholder="https://example.com/logo.png or /ebf-logo.jpg"
                    value={brand?.logoUrl?.startsWith('data:') ? '' : brand?.logoUrl || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, logoUrl: e.target.value || '/ebf-logo.jpg' }))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Banner Title</label>
                  <input
                    type="text"
                    value={brand?.title || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Navbar Title</label>
                  <input
                    type="text"
                    value={brand?.navTitle || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, navTitle: e.target.value }))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={brand?.subtitle || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Authenticated Official Session */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-100">Authenticated Official Session</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Signed in as <strong className="text-slate-700 dark:text-slate-200">{adminEmail || 'Official Admin'}</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogoutAdmin?.();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
