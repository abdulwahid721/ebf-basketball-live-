import React, { useState } from 'react';
import { Clock, MapPin, Zap, Flame, Award, ChevronRight, Play, Pause } from 'lucide-react';
import ClubLogo from './ClubLogo';

export default function MatchesView({ matches, teams, onQuickScore, onOpenScorekeeper, isAdmin = false }) {
  const [filter, setFilter] = useState('ALL');

  const getTeam = (id) => teams.find((t) => t.id === id) || { name: 'Unknown Team', shortName: 'UNK', badge: '🏀', logoBg: 'bg-slate-700', logoColor: 'text-white' };

  const filteredMatches = matches.filter((m) => {
    if (filter === 'LIVE') return m.status === 'LIVE';
    if (filter === 'FINISHED') return m.status === 'FINISHED';
    if (filter === 'UPCOMING') return m.status === 'UPCOMING';
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl overflow-x-auto no-scrollbar max-w-full">
          {['ALL', 'LIVE', 'FINISHED', 'UPCOMING'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                filter === f
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f === 'LIVE' && <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>}
              {f}
            </button>
          ))}
        </div>

        <div className="text-[11px] sm:text-xs font-bold text-slate-500">
          {filteredMatches.length} Matches • Round 5
        </div>
      </div>

      {/* Matches List */}
      <div className="grid grid-cols-1 gap-6">
        {filteredMatches.map((match) => {
          const home = getTeam(match.homeTeamId);
          const away = getTeam(match.awayTeamId);
          const isLive = match.status === 'LIVE';
          const isFinished = match.status === 'FINISHED';

          return (
            <div
              key={match.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                isLive
                  ? 'border-emerald-300 shadow-md ring-1 ring-emerald-200'
                  : 'border-slate-200 shadow-sm hover:shadow'
              }`}
            >
              {/* Match Card Top Banner */}
              <div
                className={`px-5 py-3 flex items-center justify-between border-b ${
                  isLive
                    ? 'bg-emerald-50/70 border-emerald-100'
                    : 'bg-slate-50/70 border-slate-100'
                }`}
              >
                <div className="flex items-center space-x-2">
                  {isLive ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black tracking-wider uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                      LIVE
                    </div>
                  ) : isFinished ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold uppercase tracking-wider">
                      FINAL
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
                      {match.time || 'UPCOMING'}
                    </span>
                  )}

                  {isLive && (
                    <span className="text-xs font-bold text-emerald-800">
                      {match.quarter} • {match.timeRemaining}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate max-w-[200px]">{match.venue}</span>
                </div>
              </div>

              {/* Match Content (Compact 3-column mobile scoreboard, wide desktop scoreboard) */}
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-7 items-center gap-2 sm:gap-6">
                  
                  {/* Home Team */}
                  <div className="col-span-2 md:col-span-3 flex flex-col md:flex-row items-center md:justify-end gap-1.5 md:gap-4 text-center md:text-right">
                    <div className="order-2 md:order-1 min-w-0 w-full md:w-auto">
                      <h3 className="text-xs sm:text-base md:text-lg font-extrabold text-slate-900 leading-tight line-clamp-2 md:line-clamp-none">
                        {home.name}
                      </h3>
                      <div className="text-[10px] sm:text-xs text-slate-400 font-semibold">{home.shortName}</div>
                    </div>
                    <div className="order-1 md:order-2 shrink-0">
                      <ClubLogo teamId={home.id} logoUrl={home.logoUrl} size="lg" />
                    </div>
                  </div>

                  {/* Scoreboard Middle */}
                  <div className="col-span-3 md:col-span-1 text-center py-1 md:py-0 md:border-x border-slate-100 flex flex-col items-center justify-center">
                    {match.status === 'UPCOMING' ? (
                      <div className="px-3 py-1 rounded-lg bg-slate-100 text-slate-500 font-extrabold text-xs sm:text-sm uppercase tracking-wider">
                        VS
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-1.5 sm:space-x-3">
                        <span className={`text-2xl sm:text-3xl md:text-4xl font-black tabular-nums ${
                          match.homeScore > match.awayScore ? 'text-slate-900' : 'text-slate-500'
                        }`}>
                          {match.homeScore}
                        </span>
                        <span className="text-slate-300 font-bold text-lg sm:text-2xl">-</span>
                        <span className={`text-2xl sm:text-3xl md:text-4xl font-black tabular-nums ${
                          match.awayScore > match.homeScore ? 'text-slate-900' : 'text-slate-500'
                        }`}>
                          {match.awayScore}
                        </span>
                      </div>
                    )}
                    {isLive && (
                      <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">
                        Active Play
                      </span>
                    )}
                  </div>

                  {/* Away Team */}
                  <div className="col-span-2 md:col-span-3 flex flex-col md:flex-row items-center md:justify-start gap-1.5 md:gap-4 text-center md:text-left">
                    <div className="shrink-0">
                      <ClubLogo teamId={away.id} logoUrl={away.logoUrl} size="lg" />
                    </div>
                    <div className="min-w-0 w-full md:w-auto">
                      <h3 className="text-xs sm:text-base md:text-lg font-extrabold text-slate-900 leading-tight line-clamp-2 md:line-clamp-none">
                        {away.name}
                      </h3>
                      <div className="text-[10px] sm:text-xs text-slate-400 font-semibold">{away.shortName}</div>
                    </div>
                  </div>

                </div>

                {/* Quarters breakdown table for Live / Finished */}
                {match.quarters && (
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <div className="overflow-x-auto">
                      <table className="w-full text-center text-xs">
                        <thead>
                          <tr className="text-slate-400 font-bold">
                            <th className="text-left font-normal py-1">Team</th>
                            <th className="py-1">Q1</th>
                            <th className="py-1">Q2</th>
                            <th className="py-1">Q3</th>
                            <th className="py-1">Q4</th>
                            <th className="py-1 font-bold text-slate-700">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 font-medium">
                          <tr>
                            <td className="text-left py-1 text-slate-700 font-bold">{home.name}</td>
                            <td className="py-1 text-slate-500">{match.quarters.home[0]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.home[1]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.home[2]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.home[3]}</td>
                            <td className="py-1 font-extrabold text-slate-900">{match.homeScore}</td>
                          </tr>
                          <tr>
                            <td className="text-left py-1 text-slate-700 font-bold">{away.name}</td>
                            <td className="py-1 text-slate-500">{match.quarters.away[0]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.away[1]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.away[2]}</td>
                            <td className="py-1 text-slate-500">{match.quarters.away[3]}</td>
                            <td className="py-1 font-extrabold text-slate-900">{match.awayScore}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Live Quick Scoring Bar (Only visible to Authorized Scorekeepers / Admins) */}
                {isLive && isAdmin && (
                  <div className="mt-5 pt-4 border-t border-slate-100 bg-slate-50 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 flex flex-wrap items-center justify-between gap-3 animate-fadeIn">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Quick Add Points:
                      </span>
                      <div className="inline-flex rounded-lg shadow-sm">
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 1)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-l-md"
                        >
                          +{home.shortName} 1
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 2)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border-t border-b border-slate-200"
                        >
                          +2
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'home', 3)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-r-md"
                        >
                          +3
                        </button>
                      </div>

                      <div className="inline-flex rounded-lg shadow-sm">
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 1)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-l-md"
                        >
                          +{away.shortName} 1
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 2)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border-t border-b border-slate-200"
                        >
                          +2
                        </button>
                        <button
                          onClick={() => onQuickScore(match.id, 'away', 3)}
                          className="px-2 py-1 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-r-md"
                        >
                          +3
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={onOpenScorekeeper}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      <span>Full Match Control</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
