import React, { useState, useEffect } from 'react';
import { Users, ArrowLeftRight, Shield, Clock } from 'lucide-react';
import ClubLogo from './ClubLogo';
import { getTeamDisplayName } from '../i18n/translations';

export default function LineupsView({
  matches = [],
  teams = [],
  t,
  lang = 'en',
  isAdmin = false,
  selectedMatchId: controlledMatchId,
  setSelectedMatchId: setControlledMatchId,
  onUpdateMatchLineup,
}) {
  const [internalMatchId, setInternalMatchId] = useState(matches[0]?.id || '');
  const selectedMatchId = controlledMatchId || internalMatchId;
  const setSelectedMatchId = (id) => {
    setInternalMatchId(id);
    setControlledMatchId?.(id);
  };

  useEffect(() => {
    if (matches.length > 0 && !matches.some((m) => m.id === selectedMatchId)) {
      setSelectedMatchId(matches[0].id);
    }
  }, [matches, selectedMatchId]);

  const selectedMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  const getTeam = (id) =>
    teams.find((tm) => tm.id === id) || {
      id,
      name: 'Unknown Team',
      shortName: 'TBD',
      roster: [],
    };

  // Substitution form state (Admin only)
  const [subSide, setSubSide] = useState('home');
  const [subInId, setSubInId] = useState('');
  const [subOutId, setSubOutId] = useState('');
  const [subQuarter, setSubQuarter] = useState('Q1');
  const [subClock, setSubClock] = useState('05:00');

  if (!selectedMatch) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
        <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          No matches available for lineups yet.
        </p>
      </div>
    );
  }

  const home = getTeam(selectedMatch.homeTeamId);
  const away = getTeam(selectedMatch.awayTeamId);

  const getSplitRoster = (team, side) => {
    const roster = team.roster || [];
    const customStarters = selectedMatch.lineups?.[side]?.starters;
    if (Array.isArray(customStarters) && customStarters.length > 0) {
      const starterSet = new Set(customStarters);
      return {
        starters: roster.filter((p) => starterSet.has(p.id)),
        bench: roster.filter((p) => !starterSet.has(p.id)),
      };
    }
    return {
      starters: roster.slice(0, 5),
      bench: roster.slice(5),
    };
  };

  const homeSplit = getSplitRoster(home, 'home');
  const awaySplit = getSplitRoster(away, 'away');
  const substitutions = selectedMatch.substitutions || [];

  const activeSideSplit = subSide === 'home' ? homeSplit : awaySplit;

  const handleRecordSub = (e) => {
    e.preventDefault();
    if (!subInId || !subOutId || !onUpdateMatchLineup) return;
    const activeTeam = subSide === 'home' ? home : away;
    const playerIn = (activeTeam.roster || []).find((p) => p.id === subInId);
    const playerOut = (activeTeam.roster || []).find((p) => p.id === subOutId);
    if (!playerIn || !playerOut) return;

    const newStarters = activeSideSplit.starters
      .map((p) => (p.id === subOutId ? subInId : p.id));

    const newSub = {
      id: `sub_${Date.now()}`,
      side: subSide,
      teamShort: activeTeam.shortName,
      inName: lang === 'am' ? (playerIn.nameAm || playerIn.name) : playerIn.name,
      inNum: playerIn.num,
      outName: lang === 'am' ? (playerOut.nameAm || playerOut.name) : playerOut.name,
      outNum: playerOut.num,
      quarter: subQuarter,
      clock: subClock,
    };

    const updatedLineups = {
      ...(selectedMatch.lineups || {}),
      [subSide]: { starters: newStarters },
    };
    const updatedSubs = [newSub, ...substitutions];

    onUpdateMatchLineup(selectedMatch.id, updatedLineups, updatedSubs);
    setSubInId('');
    setSubOutId('');
  };

  const renderTeamColumn = (team, split, label) => (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      <div className="px-4 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="sm" />
          <div>
            <div className="font-nba text-lg font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
              {getTeamDisplayName(team, lang)}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {label}
            </div>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#1D428A]/10 text-[#1D428A] dark:bg-blue-950 dark:text-blue-300 text-[10px] font-black uppercase">
          {split.starters.length} Starters
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Starting 5 */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Starting 5 (On Court)</span>
          </div>
          {split.starters.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">No players in roster yet.</p>
          ) : (
            <div className="space-y-1.5">
              {split.starters.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#1D428A] text-white font-black text-xs flex items-center justify-center shrink-0">
                      #{p.num}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {lang === 'am' ? (p.nameAm || p.name) : (p.name || p.nameAm)}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-[10px] font-extrabold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
                    {p.pos}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bench */}
        <div>
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
            Bench ({split.bench.length})
          </div>
          {split.bench.length === 0 ? (
            <p className="text-xs text-slate-400 py-1">No bench players listed.</p>
          ) : (
            <div className="space-y-1.5">
              {split.bench.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-black text-xs flex items-center justify-center shrink-0">
                      #{p.num}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                      {lang === 'am' ? (p.nameAm || p.name) : (p.name || p.nameAm)}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-[10px] font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shrink-0">
                    {p.pos}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Match Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-nba text-2xl sm:text-3xl font-extrabold tracking-wider uppercase text-slate-900 dark:text-white flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#C8102E]" />
            <span>Match Lineups &amp; Substitutions</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Starting 5, bench rotation, and live substitution log for each match
          </p>
        </div>

        <select
          value={selectedMatch.id}
          onChange={(e) => setSelectedMatchId(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 shadow-sm"
        >
          {matches.map((m) => {
            const h = getTeam(m.homeTeamId);
            const a = getTeam(m.awayTeamId);
            return (
              <option key={m.id} value={m.id}>
                R{m.round || 5}: {h.shortName} vs {a.shortName} ({m.status})
              </option>
            );
          })}
        </select>
      </div>

      {/* Admin Substitution Form (Only visible when logged in as Admin) */}
      {isAdmin && (
        <form
          onSubmit={handleRecordSub}
          className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-900 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#1D428A] dark:text-blue-400">
            <ArrowLeftRight className="w-4 h-4" />
            <span>Admin: Record Substitution</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <select
              value={subSide}
              onChange={(e) => {
                setSubSide(e.target.value);
                setSubInId('');
                setSubOutId('');
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white"
            >
              <option value="home">{home.shortName} (Home)</option>
              <option value="away">{away.shortName} (Away)</option>
            </select>

            <select
              value={subOutId}
              onChange={(e) => setSubOutId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white"
              required
            >
              <option value="">Player OUT (Starter)...</option>
              {activeSideSplit.starters.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.num} {p.name}
                </option>
              ))}
            </select>

            <select
              value={subInId}
              onChange={(e) => setSubInId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white"
              required
            >
              <option value="">Player IN (Bench)...</option>
              {activeSideSplit.bench.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.num} {p.name}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                value={subQuarter}
                onChange={(e) => setSubQuarter(e.target.value)}
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white"
              >
                {['Q1', 'Q2', 'Q3', 'Q4', 'OT'].map((q) => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
              <input
                type="text"
                value={subClock}
                onChange={(e) => setSubClock(e.target.value)}
                placeholder="05:00"
                className="w-1/2 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="px-3 py-2 rounded-lg bg-[#1D428A] hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider"
            >
              Confirm Sub
            </button>
          </div>
        </form>
      )}

      {/* NBA-Style Basketball Court with Starting 5 Players */}
      <div className="bg-[#c88a4b] dark:bg-[#a66e38] rounded-2xl border-4 border-[#05080f] shadow-xl overflow-hidden relative">
        {/* Court Markings */}
        <div className="relative w-full min-h-[300px] sm:min-h-[340px] flex items-stretch">
          {/* Center Court Line & Circle */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-white/80 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-white/80 bg-[#1D428A]/30 flex items-center justify-center pointer-events-none">
            <span className="font-nba text-xs font-extrabold text-white/90 tracking-widest">EBF</span>
          </div>

          {/* Left Key / Paint (Home) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-20 sm:w-28 h-32 sm:h-36 border-2 border-l-0 border-white/80 bg-[#1D428A]/25 pointer-events-none" />
          {/* Right Key / Paint (Away) */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-20 sm:w-28 h-32 sm:h-36 border-2 border-r-0 border-white/80 bg-[#C8102E]/25 pointer-events-none" />

          {/* Home Starting 5 (Left Half-Court) */}
          <div className="w-1/2 p-3 sm:p-5 flex flex-col justify-between relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1D428A] text-white text-[10px] font-black uppercase tracking-wider self-start shadow">
              <span>{home.shortName} • HOME</span>
            </div>
            <div className="grid grid-cols-2 gap-2 my-auto py-3">
              {homeSplit.starters.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 bg-[#05080f]/85 backdrop-blur-sm text-white px-2.5 py-1.5 rounded-xl border border-white/20 shadow-md ${
                    idx === 4 ? 'col-span-2 justify-self-center' : ''
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-[#1D428A] text-white font-black text-[11px] flex items-center justify-center shrink-0">
                    #{p.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold truncate">
                      {lang === 'am' ? (p.nameAm || p.name) : (p.name || p.nameAm)}
                    </div>
                    <div className="text-[9px] font-bold text-amber-300 uppercase">{p.pos}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Away Starting 5 (Right Half-Court) */}
          <div className="w-1/2 p-3 sm:p-5 flex flex-col justify-between relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C8102E] text-white text-[10px] font-black uppercase tracking-wider self-end shadow">
              <span>{away.shortName} • AWAY</span>
            </div>
            <div className="grid grid-cols-2 gap-2 my-auto py-3">
              {awaySplit.starters.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 bg-[#05080f]/85 backdrop-blur-sm text-white px-2.5 py-1.5 rounded-xl border border-white/20 shadow-md ${
                    idx === 4 ? 'col-span-2 justify-self-center' : ''
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-[#C8102E] text-white font-black text-[11px] flex items-center justify-center shrink-0">
                    #{p.num}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold truncate">
                      {lang === 'am' ? (p.nameAm || p.name) : (p.name || p.nameAm)}
                    </div>
                    <div className="text-[9px] font-bold text-amber-300 uppercase">{p.pos}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Home vs Away Lineups */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {renderTeamColumn(home, homeSplit, 'Home Team')}
        {renderTeamColumn(away, awaySplit, 'Away Team')}
      </div>

      {/* Substitutions Log */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <ArrowLeftRight className="w-4 h-4 text-[#C8102E]" />
          <span>Substitutions Log ({substitutions.length})</span>
        </div>

        {substitutions.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">
            No substitutions recorded for this match yet.
          </p>
        ) : (
          <div className="space-y-2">
            {substitutions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-xs"
              >
                <div className="flex items-center gap-2 font-bold">
                  <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-black">
                    {sub.teamShort}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ▲ IN: #{sub.inNum} {sub.inName}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">|</span>
                  <span className="text-rose-500 dark:text-rose-400">
                    ▼ OUT: #{sub.outNum} {sub.outName}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{sub.quarter} • {sub.clock}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
