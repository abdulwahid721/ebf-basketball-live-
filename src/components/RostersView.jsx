import React, { useState, useEffect, useRef } from 'react';
import { Users, Trophy, Search } from 'lucide-react';
import ClubLogo from './ClubLogo';
import { getTeamDisplayName, getVenueDisplayName } from '../i18n/translations';

export default function RostersView({
  teams,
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
  const filteredRoster = (selectedTeam?.roster || []).filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.pos.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.num).includes(searchQuery)
  );

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Top Section: League Leaders Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-slate-700/60">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.leadersBadge}</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black tracking-tight">
              {t.leadersHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t.leadersSubheading}
            </p>
          </div>

          <div className="flex bg-slate-800/90 p-1 rounded-2xl border border-slate-700/80 overflow-x-auto no-scrollbar">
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

        {/* Top 5 Leaders Cards */}
        <div className="flex overflow-x-auto no-scrollbar snap-x gap-3 mt-5 pb-1 lg:grid lg:grid-cols-5 lg:gap-3.5">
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
                className={`text-left snap-start shrink-0 w-[165px] sm:w-[190px] lg:w-auto rounded-2xl p-4 transition-all relative cursor-pointer ${
                  isFirst
                    ? 'bg-gradient-to-b from-amber-500/20 to-slate-800/90 border-2 border-amber-400/50 shadow-lg hover:border-amber-300'
                    : 'bg-slate-800/60 border border-slate-700/60 hover:bg-slate-800 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                      isFirst
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : rank === 3
                        ? 'bg-amber-700 text-amber-100'
                        : 'bg-slate-700 text-slate-400'
                    }`}
                  >
                    {rank}
                  </span>
                  <ClubLogo teamId={player.teamId} logoUrl={player.teamLogo} size="xs" />
                </div>

                <div className="flex items-center gap-3 mb-2">
                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      className="w-10 h-10 rounded-full object-cover border border-slate-600 shrink-0 bg-slate-700"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-extrabold text-xs text-slate-200 shrink-0">
                      #{player.num}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm text-white truncate">
                      {player.name}
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold flex items-center gap-1 mt-0.5">
                      <span>#{player.num}</span>
                      <span>•</span>
                      <span>{player.pos}</span>
                      <span>•</span>
                      <span className="text-slate-300">{player.teamShort}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-baseline justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {statLabel}
                  </span>
                  <span
                    className={`text-xl sm:text-2xl font-black ${
                      isFirst ? 'text-amber-400' : 'text-blue-400'
                    }`}
                  >
                    {player[statKey]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Rosters Explorer */}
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

        {/* Team Tabs Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {teams.map((team) => {
            const isSelected = team.id === selectedTeamId;
            return (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="xs" />
                <span>{getTeamDisplayName(team, lang)}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Team Info Card */}
        {selectedTeam && (
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <ClubLogo teamId={selectedTeam.id} logoUrl={selectedTeam.logoUrl} size="lg" />
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-slate-100 leading-tight">
                  {getTeamDisplayName(selectedTeam, lang)}
                </h4>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1 flex flex-wrap gap-x-3 gap-y-1">
                  <span>
                    {t.headCoach}: <strong className="text-slate-800 dark:text-slate-200">{selectedTeam.coach || 'N/A'}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    {t.homeArena}: <strong className="text-slate-800 dark:text-slate-200">{getVenueDisplayName(selectedTeam.arena, lang) || 'Regional Stadium'}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-right">
              <div>
                <div className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase">{t.record}</div>
                <div className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {selectedTeam.w}{t.w} - {selectedTeam.l}{t.l} ({selectedTeam.pts} {t.pts})
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Roster Table */}
        <div className="overflow-x-auto no-scrollbar rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/70 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <th className="py-3 px-4 w-14 text-center">#</th>
                <th className="py-3 px-4 min-w-[160px]">{t.player}</th>
                <th className="py-3 px-3 text-center">{t.pos}</th>
                <th className="py-3 px-3 text-center">{t.height}</th>
                <th className="py-3 px-3 text-center font-bold text-slate-700 dark:text-slate-300">PPG</th>
                <th className="py-3 px-3 text-center">RPG</th>
                <th className="py-3 px-3 text-center">APG</th>
                <th className="py-3 px-3 text-center">SPG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
              {filteredRoster.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-xs text-slate-400 dark:text-slate-500">
                    No players found in this squad yet.
                  </td>
                </tr>
              ) : (
                filteredRoster.map((player) => (
                <tr key={player.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3.5 px-4 text-center font-black text-blue-600 dark:text-blue-400">
                    <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center justify-center font-bold text-xs">
                      {player.num}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-3">
                      {player.photoUrl ? (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-slate-500 dark:text-slate-300 shrink-0">
                          {player.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-slate-100 truncate">{player.name}</div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">{getTeamDisplayName(selectedTeam, lang)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
                      {player.pos}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-center text-slate-500 dark:text-slate-400 font-semibold">{player.height}</td>
                  <td className="py-3.5 px-3 text-center font-extrabold text-slate-900 dark:text-white text-sm">{player.ppg}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-semibold">{player.rpg}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-semibold">{player.apg}</td>
                  <td className="py-3.5 px-3 text-center text-slate-500 dark:text-slate-400">{player.spg}</td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
