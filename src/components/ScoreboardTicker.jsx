import React from 'react';
import ClubLogo from './ClubLogo';

export default function ScoreboardTicker({ matches = [], teams = [], t, onSelectMatch }) {
  if (!matches || matches.length === 0) return null;

  const getTeam = (id) =>
    teams.find((tm) => tm.id === id) || {
      id,
      shortName: id?.slice(0, 3)?.toUpperCase() || 'TBD',
      logoUrl: '',
    };

  // Show LIVE first, then UPCOMING, then FINISHED (up to 10 games)
  const sorted = [...matches]
    .sort((a, b) => {
      const order = { LIVE: 0, UPCOMING: 1, FINISHED: 2 };
      return (order[a.status] ?? 3) - (order[b.status] ?? 3);
    })
    .slice(0, 10);

  return (
    <div className="bg-[#0a0f1c] border-b border-slate-800/90 text-white">
      <div className="max-w-7xl mx-auto px-2 sm:px-6">
        <div className="flex items-stretch overflow-x-auto no-scrollbar divide-x divide-slate-800/80">
          {sorted.map((m) => {
            const home = getTeam(m.homeTeamId);
            const away = getTeam(m.awayTeamId);
            const isLive = m.status === 'LIVE';
            const isUpcoming = m.status === 'UPCOMING';

            return (
              <button
                key={m.id}
                type="button"
                onClick={onSelectMatch}
                className="shrink-0 w-40 sm:w-44 px-3 py-2 hover:bg-slate-800/60 transition-colors text-left flex flex-col justify-between gap-1 group"
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                  {isLive ? (
                    <span className="inline-flex items-center gap-1 text-[#ff3b5c]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ff3b5c] animate-ping" />
                      <span>{t.live} • {m.quarter || 'Q1'}</span>
                    </span>
                  ) : isUpcoming ? (
                    <span className="text-slate-400">{m.time || t.filterUpcoming}</span>
                  ) : (
                    <span className="text-slate-400">{t.finalBadge}</span>
                  )}
                  <span className="text-slate-500">R{m.round || 5}</span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ClubLogo teamId={home.id} logoUrl={home.logoUrl} size="xs" />
                      <span className="font-bold text-slate-200 group-hover:text-white truncate">
                        {home.shortName}
                      </span>
                    </div>
                    <span className={`font-nba text-sm font-bold tabular-nums ${
                      !isUpcoming && m.homeScore > m.awayScore ? 'text-white' : 'text-slate-400'
                    }`}>
                      {isUpcoming ? '-' : m.homeScore}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ClubLogo teamId={away.id} logoUrl={away.logoUrl} size="xs" />
                      <span className="font-bold text-slate-200 group-hover:text-white truncate">
                        {away.shortName}
                      </span>
                    </div>
                    <span className={`font-nba text-sm font-bold tabular-nums ${
                      !isUpcoming && m.awayScore > m.homeScore ? 'text-white' : 'text-slate-400'
                    }`}>
                      {isUpcoming ? '-' : m.awayScore}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
