import React, { useState, useEffect, useRef } from 'react';
import { Users, Trophy, Search, MapPin, Shield } from 'lucide-react';
import ClubLogo from './ClubLogo';
import { getTeamDisplayName, getVenueDisplayName } from '../i18n/translations';

export default function RostersView({
  teams,
  matches = [],
  t,
  lang,
  selectedTeamId: controlledTeamId,
  setSelectedTeamId: setControlledTeamId,
  rosterFocusNonce = 0,
}) {
  const [internalTeamId, setInternalTeamId] = useState(teams[0]?.id || 'gambella');
  const selectedTeamId = controlledTeamId || internalTeamId;
  const setSelectedTeamId = (id) => {
    setInternalTeamId(id);
    setControlledTeamId?.(id);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [statCategory, setStatCategory] = useState('PTS'); // PTS, REB, AST
  const rosterSectionRef = useRef(null);

  useEffect(() => {
    if (rosterFocusNonce > 0 && rosterSectionRef.current) {
      setTimeout(() => {
        rosterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [rosterFocusNonce, selectedTeamId]);

  const allPlayers = teams.flatMap((team) =>
    (team.roster || []).map((player) => ({
      ...player,
      teamId: team.id,
      teamLogo: team.logoUrl,
      teamName: team.name,
      teamShort: team.shortName,
    }))
  );

  const topScorers = [...allPlayers].sort((a, b) => b.ppg - a.ppg).slice(0, 5);
  const topRebounders = [...allPlayers].sort((a, b) => b.rpg - a.rpg).slice(0, 5);
  const topAssists = [...allPlayers].sort((a, b) => b.apg - a.apg).slice(0, 5);

  const activeLeaders = statCategory === 'PTS' ? topScorers : statCategory === 'REB' ? topRebounders : topAssists;
  const statLabel = statCategory === 'PTS' ? 'PPG' : statCategory === 'REB' ? 'RPG' : 'APG';
  const statKey = statCategory === 'PTS' ? 'ppg' : statCategory === 'REB' ? 'rpg' : 'apg';

  const selectedTeam = teams.find((tm) => tm.id === selectedTeamId) || teams[0];
  const filteredRoster = [...(selectedTeam?.roster || [])]
    .sort((a, b) => (Number(a.num) || 0) - (Number(b.num) || 0))
    .filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.pos.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(p.num).includes(searchQuery)
    );

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn">
      
      {/* Top Section: NBA League Leaders Banner */}
      <div className="bg-gradient-to-br from-[#05080f] via-[#0d1b3e] to-[#1D428A] rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#C8102E]/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-700/60">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.leadersBadge}</span>
            </div>
            <h2 className="font-nba text-2xl sm:text-4xl font-extrabold tracking-wider uppercase">
              {t.leadersHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t.leadersSubheading}
            </p>
          </div>

          <div className="flex bg-slate-800/90 p-1 rounded-2xl border border-slate-700/80">
            {[
              { id: 'PTS', label: t.pointsPpg },
              { id: 'REB', label: t.reboundsRpg },
              { id: 'AST', label: t.assistsApg },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setStatCategory(cat.id)}
                className={`flex-1 sm:flex-none whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  statCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Top 5 Leaders in Clean Vertical Order */}
        <div className="relative z-10 flex flex-col gap-2.5 mt-5">
          {activeLeaders.map((player, idx) => {
            const rank = idx + 1;
            const isFirst = rank === 1;

            return (
              <button
                key={player.id}
                type="button"
                onClick={() => {
                  setSelectedTeamId(player.teamId);
                  rosterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`w-full text-left rounded-2xl px-4 py-3 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  isFirst
                    ? 'bg-gradient-to-r from-amber-500/20 via-slate-800/90 to-slate-800/90 border border-amber-400/50 shadow-md hover:border-amber-300'
                    : 'bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                      isFirst
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : rank === 3
                        ? 'bg-amber-700 text-amber-100'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {rank}
                  </span>

                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-slate-600 shrink-0 bg-slate-700"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-extrabold text-xs text-slate-200 shrink-0">
                      #{player.num}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base text-white truncate">
                      {lang === 'am' ? (player.nameAm || player.name) : (player.name || player.nameAm)}
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1.5 mt-0.5">
                      <ClubLogo teamId={player.teamId} logoUrl={player.teamLogo} size="xs" />
                      <span className="text-slate-300">{player.teamShort}</span>
                      <span>•</span>
                      <span>#{player.num}</span>
                      <span>•</span>
                      <span>{player.pos}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
                  <div className={`text-xl sm:text-2xl font-black tabular-nums ${isFirst ? 'text-amber-400' : 'text-blue-400'}`}>
                    {player[statKey]}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {statLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Rosters Explorer (100% Vertical Flow) */}
      <div
        id="team-roster-section"
        ref={rosterSectionRef}
        className="scroll-mt-20 bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-5 sm:space-y-6 transition-colors"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>{t.rostersTitle}</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              {t.rostersSubtitle}
            </p>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={t.searchPlayerPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Team Selector Grid (Clean vertical wrap — no horizontal scroll needed) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {teams.map((team) => {
            const isSelected = team.id === selectedTeamId;
            return (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`flex items-center space-x-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border text-left ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="xs" />
                <span className="truncate">{getTeamDisplayName(team, lang)}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Team Banner Card */}
        {selectedTeam && (
          <div className="bg-gradient-to-r from-slate-50 to-blue-50/40 dark:from-slate-800/80 dark:to-slate-800/40 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <ClubLogo teamId={selectedTeam.id} logoUrl={selectedTeam.logoUrl} size="lg" />
              <div>
                <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100 leading-tight">
                  {getTeamDisplayName(selectedTeam, lang)}
                </h4>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    {t.headCoach}: <strong className="text-slate-800 dark:text-slate-200">{selectedTeam.coach || 'N/A'}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    {t.homeArena}: <strong className="text-slate-800 dark:text-slate-200">{getVenueDisplayName(selectedTeam.arena, lang) || 'Regional Stadium'}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">{t.record}</div>
              <div className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                {selectedTeam.w}{t.w} - {selectedTeam.l}{t.l} <span className="text-blue-600 dark:text-blue-400">({selectedTeam.pts} {t.pts})</span>
              </div>
            </div>
          </div>
        )}

        {/* Team Schedule & Results (Played & Not Played) */}
        {selectedTeam && (() => {
          const teamMatches = matches
            .filter((m) => m.homeTeamId === selectedTeam.id || m.awayTeamId === selectedTeam.id)
            .sort((a, b) => (Number(a.round) || 5) - (Number(b.round) || 5));
          if (teamMatches.length === 0) return null;
          return (
            <div className="space-y-2.5">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {getTeamDisplayName(selectedTeam, lang)} • {t.matches} ({teamMatches.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {teamMatches.map((m) => {
                  const h = teams.find((tm) => tm.id === m.homeTeamId);
                  const a = teams.find((tm) => tm.id === m.awayTeamId);
                  const isLive = m.status === 'LIVE';
                  const isUpcoming = m.status === 'UPCOMING';
                  return (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                          <span className="truncate">{getTeamDisplayName(h, lang) || m.homeTeamId}</span>
                          <span className="font-black tabular-nums">{isUpcoming ? '-' : m.homeScore}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                          <span className="truncate">{getTeamDisplayName(a, lang) || m.awayTeamId}</span>
                          <span className="font-black tabular-nums">{isUpcoming ? '-' : m.awayScore}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 pl-2 border-l border-slate-200 dark:border-slate-700">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            isLive
                              ? 'bg-[#C8102E] text-white'
                              : isUpcoming
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {isLive ? t.live : isUpcoming ? t.filterUpcoming : t.finalBadge}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-semibold">
                          R{m.round || 5}
                        </div>
                        {(m.matchDay || m.time) && (
                          <div className="text-[9px] text-slate-400 mt-0.5 whitespace-nowrap">
                            {m.matchDay}{m.matchDay && m.time ? ' • ' : ''}{m.time}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Vertical Stack of Beautiful Player Cards */}
        <div className="flex flex-col gap-3">
          {filteredRoster.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
              No players found in this squad yet.
            </div>
          ) : (
            filteredRoster.map((player) => (
              <div
                key={player.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition-all p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Player Identity */}
                <div className="flex items-center space-x-3.5 min-w-0">
                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 shadow-sm"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-black text-base text-blue-600 dark:text-blue-400 shrink-0 shadow-sm">
                      #{player.num}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-black text-[11px]">
                        #{player.num}
                      </span>
                      <span className="font-extrabold text-base text-slate-900 dark:text-slate-100 truncate">
                        {lang === 'am' ? (player.nameAm || player.name) : (player.name || player.nameAm)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400 font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
                        {player.pos}
                      </span>
                      <span>•</span>
                      <span>{t.height}: {player.height}</span>
                    </div>
                  </div>
                </div>

                {/* 4-Stat Pill Grid */}
                <div className="grid grid-cols-4 gap-2 sm:gap-3 shrink-0">
                  <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 px-3 py-2 text-center">
                    <div className="text-sm sm:text-base font-black text-blue-700 dark:text-blue-300 tabular-nums">{player.ppg}</div>
                    <div className="text-[9px] font-bold uppercase text-blue-500 dark:text-blue-400">PPG</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                    <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.rpg}</div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">RPG</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                    <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.apg}</div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">APG</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                    <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.spg}</div>
                    <div className="text-[9px] font-bold uppercase text-slate-400">SPG</div>
                  </div>
                  {(player.bpg !== undefined || player.fgPct !== undefined || player.ftPct !== undefined) && (
                    <>
                      {player.bpg !== undefined && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                          <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.bpg}</div>
                          <div className="text-[9px] font-bold uppercase text-slate-400">BPG</div>
                        </div>
                      )}
                      {player.fgPct !== undefined && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                          <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.fgPct}%</div>
                          <div className="text-[9px] font-bold uppercase text-slate-400">FG%</div>
                        </div>
                      )}
                      {player.ftPct !== undefined && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3 py-2 text-center">
                          <div className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-slate-100 tabular-nums">{player.ftPct}%</div>
                          <div className="text-[9px] font-bold uppercase text-slate-400">FT%</div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>

    </div>
  );
}
