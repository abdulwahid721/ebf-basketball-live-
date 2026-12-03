import React, { useState } from 'react';
import { MapPin, ChevronRight, Award, Calendar, Clock } from 'lucide-react';
import ClubLogo from './ClubLogo';
import { getTeamDisplayName, getVenueDisplayName } from '../i18n/translations';

export default function MatchesView({ matches, teams, t, lang, onQuickScore, onOpenScorekeeper, onSelectTeam, onOpenLineup, isAdmin = false }) {
  const [filter, setFilter] = useState('ALL');
  const [roundFilter, setRoundFilter] = useState('ALL');

  const getTeam = (id) =>
    teams.find((tm) => tm.id === id) || {
      name: 'Unknown Team',
      shortName: 'UNK',
      badge: '🏀',
      logoBg: 'bg-slate-700',
      logoColor: 'text-white',
    };

  const availableRounds = Array.from(
    new Set([1, 2, 3, 4, 5, ...matches.map((m) => Number(m.round) || 5)])
  ).sort((a, b) => a - b);

  const filteredMatches = matches.filter((m) => {
    const statusMatch =
      filter === 'LIVE'
        ? m.status === 'LIVE'
        : filter === 'FINISHED'
        ? m.status === 'FINISHED'
        : filter === 'UPCOMING'
        ? m.status === 'UPCOMING'
        : true;
    const roundMatch =
      roundFilter === 'ALL' ? true : Number(m.round || 5) === Number(roundFilter);
    return statusMatch && roundMatch;
  }).sort((a, b) => (Number(a.round) || 5) - (Number(b.round) || 5));

  const filterLabels = {
    ALL: t.filterAll,
    LIVE: t.filterLive,
    FINISHED: t.filterFinished,
    UPCOMING: t.filterUpcoming,
  };

  return (
    <div className="space-y-6">
      
      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl overflow-x-auto no-scrollbar max-w-full">
          {['ALL', 'LIVE', 'FINISHED', 'UPCOMING'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                filter === f
                  ? 'bg-[#1D428A] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {f === 'LIVE' && <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>}
              {filterLabels[f]}
            </button>
          ))}
        </div>

        <div className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">
          {filteredMatches.length} {t.matchesCount}
        </div>
      </div>

      {/* Round-by-Round Schedule Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setRoundFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap border ${
            roundFilter === 'ALL'
              ? 'bg-[#C8102E] text-white border-[#C8102E] shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          {t.filterAll} {t.round}s
        </button>
        {availableRounds.map((r) => (
          <button
            key={r}
            onClick={() => setRoundFilter(r)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap border ${
              Number(roundFilter) === r
                ? 'bg-[#C8102E] text-white border-[#C8102E] shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            {t.round} {r}
          </button>
        ))}
      </div>

      {/* Matches List */}
      <div className="grid grid-cols-1 gap-6">
        {filteredMatches.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
            <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
              No matches in this filter yet.
            </p>
          </div>
        ) : (
          filteredMatches.map((match) => {
          const home = getTeam(match.homeTeamId);
          const away = getTeam(match.awayTeamId);
          const isLive = match.status === 'LIVE';
          const isFinished = match.status === 'FINISHED';

          return (
            <div
              key={match.id}
              className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all overflow-hidden ${
                isLive
                  ? 'border-[#C8102E]/60 shadow-lg ring-1 ring-[#C8102E]/20'
                  : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md'
              }`}
            >
              {/* Match Card Top Banner */}
              <div
                className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 border-b ${
                  isLive
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-100 dark:border-emerald-900'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {isLive ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8102E] text-white text-[10px] font-black tracking-wider uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                      {t.live}
                    </div>
                  ) : isFinished ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wider">
                      {t.finalBadge}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
                      {t.filterUpcoming}
                    </span>
                  )}

                  {isLive && (
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      {match.quarter} • {match.timeRemaining}
                    </span>
                  )}

                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                    • {t.round} {match.round || 5}
                  </span>
                </div>

                {/* Match Day, Exact Time & Venue */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-semibold min-w-0">
                  {(match.matchDay || match.time) && (
                    <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>{match.matchDay || 'Match Day'}</span>
                      {match.time && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">•</span>
                          <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="font-bold">{match.time}</span>
                        </>
                      )}
                    </span>
                  )}
                  {match.venue && (
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-medium min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span className="truncate max-w-[180px] sm:max-w-[240px]">{getVenueDisplayName(match.venue, lang)}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Match Content (Compact 3-column mobile scoreboard, wide desktop scoreboard) */}
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-7 items-center gap-2 sm:gap-6">
                  
                  {/* Home Team */}
                  <button
                    type="button"
                    onClick={() => onSelectTeam?.(home.id)}
                    className="col-span-2 md:col-span-3 flex flex-col md:flex-row items-center md:justify-end gap-1.5 md:gap-4 text-center md:text-right group cursor-pointer focus:outline-none"
                    title="View team squad"
                  >
                    <div className="order-2 md:order-1 min-w-0 w-full md:w-auto">
                      <h3 className="text-xs sm:text-base md:text-lg font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight line-clamp-2 md:line-clamp-none">
                        {getTeamDisplayName(home, lang)}
                      </h3>
                      <div className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-semibold">{home.shortName}</div>
                    </div>
                    <div className="order-1 md:order-2 shrink-0 group-hover:scale-105 transition-transform">
                      <ClubLogo teamId={home.id} logoUrl={home.logoUrl} size="lg" />
                    </div>
                  </button>

                  {/* Scoreboard Middle */}
                  <div className="col-span-3 md:col-span-1 text-center py-1 md:py-0 md:border-x border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center">
                    {match.status === 'UPCOMING' ? (
                      <div className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-extrabold text-xs sm:text-sm uppercase tracking-wider">
                        VS
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-1.5 sm:space-x-3">
                        <span className={`font-nba text-3xl sm:text-4xl md:text-5xl font-extrabold tabular-nums ${
                          match.homeScore > match.awayScore ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                        }`}>
                          {match.homeScore}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600 font-bold text-lg sm:text-2xl">-</span>
                        <span className={`font-nba text-3xl sm:text-4xl md:text-5xl font-extrabold tabular-nums ${
                          match.awayScore > match.homeScore ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                        }`}>
                          {match.awayScore}
                        </span>
                      </div>
                    )}
                    {isLive && (
                      <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mt-1">
                        {t.activePlay}
                      </span>
                    )}
                  </div>

                  {/* Away Team */}
                  <button
                    type="button"
                    onClick={() => onSelectTeam?.(away.id)}
                    className="col-span-2 md:col-span-3 flex flex-col md:flex-row items-center md:justify-start gap-1.5 md:gap-4 text-center md:text-left group cursor-pointer focus:outline-none"
                    title="View team squad"
                  >
                    <div className="shrink-0 group-hover:scale-105 transition-transform">
                      <ClubLogo teamId={away.id} logoUrl={away.logoUrl} size="lg" />
                    </div>
                    <div className="min-w-0 w-full md:w-auto">
                      <h3 className="text-xs sm:text-base md:text-lg font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-tight line-clamp-2 md:line-clamp-none">
                        {getTeamDisplayName(away, lang)}
                      </h3>
                      <div className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-semibold">{away.shortName}</div>
                    </div>
                  </button>

                </div>

                {/* Quarters breakdown table for Live / Finished */}
                {match.quarters && (
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="overflow-x-auto">
                      <table className="w-full text-center text-xs">
                        <thead>
                          <tr className="text-slate-400 dark:text-slate-500 font-bold">
                            <th className="text-left font-normal py-1">{t.team}</th>
                            <th className="py-1">Q1</th>
                            <th className="py-1">Q2</th>
                            <th className="py-1">Q3</th>
                            <th className="py-1">Q4</th>
                            <th className="py-1 font-bold text-slate-700 dark:text-slate-200">{t.total}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800 font-medium">
                          <tr>
                            <td className="text-left py-1 text-slate-700 dark:text-slate-200 font-bold">{getTeamDisplayName(home, lang)}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.home[0]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.home[1]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.home[2]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.home[3]}</td>
                            <td className="py-1 font-extrabold text-slate-900 dark:text-white">{match.homeScore}</td>
                          </tr>
                          <tr>
                            <td className="text-left py-1 text-slate-700 dark:text-slate-200 font-bold">{getTeamDisplayName(away, lang)}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.away[0]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.away[1]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.away[2]}</td>
                            <td className="py-1 text-slate-500 dark:text-slate-400">{match.quarters.away[3]}</td>
                            <td className="py-1 font-extrabold text-slate-900 dark:text-white">{match.awayScore}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Top Scorer(s) Banner (only shown for LIVE and FINISHED matches) */}
                {match.status !== 'UPCOMING' && match.topScorer && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold">
                      <Award className="w-3.5 h-3.5" />
                      <span>{t.topScorerLabel}:</span>
                    </span>
                    {match.topScorer
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((scorer, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-extrabold text-slate-800 dark:text-slate-100"
                        >
                          {scorer}
                        </span>
                      ))}
                  </div>
                )}

                {onOpenLineup && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenLineup(match.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1D428A]/10 hover:bg-[#1D428A] text-[#1D428A] hover:text-white dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-600 dark:hover:text-white text-xs font-bold transition-colors"
                    >
                      <span>Lineups &amp; Substitutions</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Live Quick Scoring Bar (Only visible to Authorized Scorekeepers / Admins) */}
                {isLive && isAdmin && (
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        {t.quickAddPoints}
                      </span>
                      <div className="inline-flex rounded-lg shadow-sm">
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 1)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-l-md"
                        >
                          +{home.shortName} 1
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 2)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-t border-b border-slate-200 dark:border-slate-700"
                        >
                          +2
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 3)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-r-md"
                        >
                          +3
                        </button>
                      </div>

                      <div className="inline-flex rounded-lg shadow-sm">
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 1)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-l-md"
                        >
                          +{away.shortName} 1
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 2)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-t border-b border-slate-200 dark:border-slate-700"
                        >
                          +2
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 3)}
                          className="px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-r-md"
                        >
                          +3
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={onOpenScorekeeper}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1"
                    >
                      <span>{t.fullMatchControl}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              </div>
            </div>
          );
        })
        )}
      </div>

    </div>
  );
}
