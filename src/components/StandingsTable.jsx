import React, { useRef, useState } from 'react';
import { Share2, Image, ChevronDown, Star, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import ClubLogo from './ClubLogo';
import { getTeamDisplayName } from '../i18n/translations';

export default function StandingsTable({
  teams,
  matches = [],
  brand,
  t,
  lang,
  isDark,
  selectedLeague,
  setSelectedLeague,
  leagues,
  selectedSeason,
  setSelectedSeason,
  seasons,
  selectedRound,
  setSelectedRound,
  rounds,
  roundOnly,
  setRoundOnly,
  onShare,
  onSelectTeam,
}) {
  const tableRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const bannerTitle =
    lang === 'am' && brand?.title === 'EBF League Standings'
      ? t.leagueTitleDefault
      : brand?.title || t.leagueTitleDefault;
  const bannerSubtitle =
    lang === 'am' && brand?.subtitle === 'Ethiopian Basketball Federation'
      ? t.leagueSubtitleDefault
      : brand?.subtitle || t.leagueSubtitleDefault;

  const handleExportPNG = async () => {
    if (!tableRef.current) return;
    try {
      setIsExporting(true);
      const canvas = await html2canvas(tableRef.current, {
        scale: 2,
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        useCORS: true,
        width: tableRef.current.scrollWidth,
        windowWidth: tableRef.current.scrollWidth + 40,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `EBF-Standings-${selectedLeague.code}-Round${selectedRound.id || selectedRound}.png`;
      link.href = dataUrl;
      link.click();
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to export PNG', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Sort teams by points desc, then point difference desc
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    return b.pd - a.pd;
  });

  const roundDisplayName =
    selectedRound.type === 'global'
      ? `${t.global} ${t.seasonWord}`
      : `${t.round} ${selectedRound.id}`;

  return (
    <div className="space-y-6">
      
      {/* NBA Broadcast Hero Banner */}
      <div className="bg-gradient-to-r from-[#05080f] via-[#0d1b3e] to-[#1D428A] rounded-2xl p-4 sm:p-6 border border-slate-800 shadow-lg flex items-center justify-between gap-3 text-white relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-[#C8102E]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 relative z-10">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-white/20 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
            <img
              src={brand?.logoUrl || '/ebf-logo.jpg'}
              alt="Ethiopian Basketball Federation Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-nba text-xl sm:text-3xl font-extrabold text-white tracking-wider uppercase truncate">
              {bannerTitle}
            </h1>
            <p className="text-[11px] sm:text-sm text-slate-300 font-medium truncate">
              {bannerSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center shrink-0 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C8102E] text-white text-[10px] sm:text-xs font-black tracking-widest uppercase shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            <span className="hidden sm:inline">{t.live.toUpperCase()} • {t.round.toUpperCase()} 5</span>
            <span className="sm:hidden">{t.live.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Selectors Bar: League & Season */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-md">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            {t.leagueLabel}
          </label>
          <div className="relative">
            <select
              value={selectedLeague.id}
              onChange={(e) => setSelectedLeague(leagues.find(l => l.id === e.target.value))}
              className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-9 cursor-pointer"
            >
              {leagues.map((l) => (
                <option key={l.id} value={l.id}>{t.leagues[l.id] || l.name}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
            {t.seasonLabel}
          </label>
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-9 cursor-pointer"
            >
              {seasons.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Select Round Navigation Tabs */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
          {t.selectRound}
        </label>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-1 sm:flex-wrap">
          {rounds.map((round) => {
            const isSelected = selectedRound.id === round.id;
            const isGlobal = round.type === 'global';
            const rLabel = isGlobal ? `${t.global} ${t.seasonWord}` : `${t.round} ${round.id}`;

            if (isSelected) {
              return (
                <button
                  key={round.id}
                  onClick={() => setSelectedRound(round)}
                  className="snap-start shrink-0 px-4 py-2 rounded-xl bg-[#1D428A] text-white font-bold text-xs tracking-tight shadow-md text-center flex flex-col items-center justify-center transition-all min-w-[86px] sm:min-w-[90px] ring-2 ring-[#1D428A]/30"
                >
                  <span className="text-[10px] sm:text-[11px]">{round.season}</span>
                  <span className="text-xs sm:text-sm font-extrabold">{rLabel}</span>
                  <span className="text-[9px] uppercase tracking-widest opacity-90">{t.active}</span>
                </button>
              );
            }

            if (isGlobal) {
              return (
                <button
                  key={round.id}
                  onClick={() => setSelectedRound(round)}
                  className="snap-start shrink-0 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 text-slate-700 dark:text-slate-200 font-bold text-xs shadow-sm flex flex-col items-center justify-center min-w-[86px] sm:min-w-[90px] transition-all"
                >
                  <Star className="w-3.5 h-3.5 text-amber-500 mb-0.5 fill-amber-400" />
                  <span className="text-[11px] leading-tight">{t.global}</span>
                  <span className="text-[11px] leading-tight">{t.seasonWord}</span>
                </button>
              );
            }

            return (
              <button
                key={round.id}
                onClick={() => setSelectedRound(round)}
                className="snap-start shrink-0 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs shadow-sm flex flex-col items-center justify-center min-w-[82px] sm:min-w-[85px] transition-all"
              >
                <span className="text-[10px] text-slate-400 dark:text-slate-500">{round.season}</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{rLabel}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500">{t.history}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Actions Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={roundOnly}
            onClick={() => setRoundOnly(!roundOnly)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
              roundOnly ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                roundOnly ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.roundOnly}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportPNG}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors"
            title="Download Standings Table as PNG Image"
          >
            {exportSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400">{t.saved}</span>
              </>
            ) : (
              <>
                <Image className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                <span>{isExporting ? t.exporting : t.png}</span>
              </>
            )}
          </button>

          <button
            onClick={onShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.share}</span>
          </button>
        </div>
      </div>

      {/* Main Standings Table Card */}
      <div
        ref={tableRef}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden transition-colors"
      >
        {/* Table Card Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shadow-sm">
              <img
                src={brand?.logoUrl || '/ebf-logo.jpg'}
                alt="EBF Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">{t.leagueCardTitle}</div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                {selectedLeague.code}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {roundDisplayName}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              {t.seasonWord} {selectedSeason}
            </div>
          </div>
        </div>

        {/* Scrollable Table Content (Sticky Team column on mobile) */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-50/60 dark:bg-slate-800/60">
                <th className="py-3 px-2.5 sm:px-4 w-9 sm:w-12 text-center sticky left-0 bg-slate-50 dark:bg-slate-900 z-10">#</th>
                <th className="py-3 px-2.5 sm:px-4 min-w-[145px] sm:min-w-[200px] sticky left-9 sm:static bg-slate-50 dark:bg-slate-900 sm:bg-transparent z-10 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)] sm:shadow-none">{t.team}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.gp}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.w}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.l}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">WIN%</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.pf}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.pa}</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">{t.pd}</th>
                <th className="py-3 px-3 sm:px-4 text-center">{t.form}</th>
                <th className="py-3 px-3 sm:px-4 text-center font-extrabold text-slate-600 dark:text-slate-300">{t.pts}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm font-medium">
              {sortedTeams.map((team, index) => {
                const rank = index + 1;
                const isTopThree = rank <= 3;
                const isPlayoffCutoff = rank === 4;
                const winPct = team.gp > 0 ? (team.w / team.gp).toFixed(3).replace(/^0/, '') : '.000';

                return (
                  <tr
                    key={team.id}
                    onClick={() => onSelectTeam?.(team.id)}
                    className={`hover:bg-blue-50/40 dark:hover:bg-slate-800/60 transition-colors group bg-white dark:bg-slate-900 cursor-pointer ${
                      rank <= 4 ? 'border-l-4 border-l-[#1D428A] dark:border-l-blue-500' : ''
                    } ${isPlayoffCutoff ? 'border-b-2 border-dashed border-[#C8102E]/40' : ''}`}
                    title="View team squad & stats"
                  >
                    <td className="py-3 sm:py-3.5 px-2.5 sm:px-4 text-center font-bold sticky left-0 bg-white dark:bg-slate-900 group-hover:bg-blue-50/40 dark:group-hover:bg-slate-800/60 z-10">
                      <span className={isTopThree ? 'text-amber-500 font-extrabold' : 'text-slate-400 dark:text-slate-500'}>
                        {rank}
                      </span>
                    </td>

                    <td className="py-3 sm:py-3.5 px-2.5 sm:px-4 sticky left-9 sm:static bg-white dark:bg-slate-900 group-hover:bg-blue-50/40 dark:group-hover:bg-slate-800/60 z-10 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)] sm:shadow-none">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="sm" />
                        <span className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate max-w-[100px] sm:max-w-none">
                          {getTeamDisplayName(team, lang)}
                        </span>
                        {team.isLivePlaying && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-300 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                            <span>{t.live}</span>
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-semibold tabular-nums">{team.gp}</td>
                    <td className="py-3.5 px-3 text-center text-slate-800 dark:text-slate-100 font-semibold tabular-nums">{team.w}</td>
                    <td className="py-3.5 px-3 text-center text-slate-800 dark:text-slate-100 font-semibold tabular-nums">{team.l}</td>
                    <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 font-semibold tabular-nums">{winPct}</td>
                    <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300 tabular-nums">{team.pf}</td>
                    <td className="py-3.5 px-3 text-center text-slate-600 dark:text-slate-300">{team.pa}</td>

                    <td className="py-3.5 px-3 text-center font-semibold">
                      <span className={team.pd > 0 ? 'text-emerald-600 dark:text-emerald-400' : team.pd < 0 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-500'}>
                        {team.pd > 0 ? `+${team.pd}` : team.pd}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center space-x-1">
                        {team.form.map((res, i) => (
                          <span
                            key={i}
                            title={res === 'W' ? 'Win' : 'Loss'}
                            className={`w-1.5 h-4 rounded-full ${
                              res === 'W' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                      {team.pts}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          <div>{t.standingsLegend}</div>
          <div className="text-slate-400 dark:text-slate-500">{t.officialFormat}</div>
        </div>
      </div>

      {/* Selected Round Match Results */}
      {(() => {
        const isGlobal = selectedRound.type === 'global';
        const roundMatches = isGlobal
          ? matches
          : matches.filter((m) => Number(m.round) === Number(selectedRound.id));
        if (roundMatches.length === 0) return null;

        return (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm p-4 sm:p-5 space-y-3 transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {roundDisplayName} • {t.matches} ({roundMatches.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {roundMatches.map((m) => {
                const h = teams.find((tm) => tm.id === m.homeTeamId);
                const a = teams.find((tm) => tm.id === m.awayTeamId);
                const isLive = m.status === 'LIVE';
                const isUpcoming = m.status === 'UPCOMING';

                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      isLive
                        ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <span className="truncate">{getTeamDisplayName(h, lang) || m.homeTeamId}</span>
                        <span className="font-black tabular-nums">{isUpcoming ? '-' : m.homeScore}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                        <span className="truncate">{getTeamDisplayName(a, lang) || m.awayTeamId}</span>
                        <span className="font-black tabular-nums">{isUpcoming ? '-' : m.awayScore}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 pl-2 border-l border-slate-200 dark:border-slate-700">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          isLive
                            ? 'bg-emerald-600 text-white'
                            : isUpcoming
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isLive ? t.live : isUpcoming ? t.filterUpcoming : t.finalBadge}
                      </span>
                      {m.time && (
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
                          {m.time}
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

    </div>
  );
}
