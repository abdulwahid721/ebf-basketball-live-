import React, { useRef, useState } from 'react';
import { Share2, Image, ChevronDown, Star, Download, Check, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';
import ClubLogo from './ClubLogo';

export default function StandingsTable({
  teams,
  brand,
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
}) {
  const tableRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportPNG = async () => {
    if (!tableRef.current) return;
    try {
      setIsExporting(true);
      const canvas = await html2canvas(tableRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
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

  return (
    <div className="space-y-6">
      
      {/* Top Banner Card (Matching exact screenshot, compact on mobile) */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
            <img
              src={brand?.logoUrl || '/ebf-logo.jpg'}
              alt="Ethiopian Basketball Federation Logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-base sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
              {brand?.title || 'EBF League Standings'}
            </h1>
            <p className="text-[11px] sm:text-sm text-slate-500 font-medium truncate">
              {brand?.subtitle || 'Ethiopian Basketball Federation'}
            </p>
          </div>
        </div>

        <div className="flex items-center shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] sm:text-xs font-bold tracking-wide uppercase">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="hidden xs:inline sm:inline">LIVE • ROUND 5</span>
            <span className="xs:hidden sm:hidden">LIVE</span>
          </div>
        </div>
      </div>

      {/* Selectors Bar: League & Season */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-md">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            League
          </label>
          <div className="relative">
            <select
              value={selectedLeague.id}
              onChange={(e) => setSelectedLeague(leagues.find(l => l.id === e.target.value))}
              className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-9 cursor-pointer"
            >
              {leagues.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Season
          </label>
          <div className="relative">
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-9 cursor-pointer"
            >
              {seasons.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Select Round Navigation Tabs (Horizontal swipe on mobile) */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
          Select Round
        </label>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x pb-1 sm:flex-wrap">
          {rounds.map((round) => {
            const isSelected = selectedRound.id === round.id;
            const isGlobal = round.type === 'global';

            if (isSelected) {
              return (
                <button
                  key={round.id}
                  onClick={() => setSelectedRound(round)}
                  className="snap-start shrink-0 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs tracking-tight shadow-sm text-center flex flex-col items-center justify-center transition-all min-w-[86px] sm:min-w-[90px]"
                >
                  <span className="text-[10px] sm:text-[11px]">{round.season}</span>
                  <span className="text-xs sm:text-sm font-extrabold">{round.name}</span>
                  <span className="text-[9px] uppercase tracking-widest opacity-90">ACTIVE</span>
                </button>
              );
            }

            if (isGlobal) {
              return (
                <button
                  key={round.id}
                  onClick={() => setSelectedRound(round)}
                  className="snap-start shrink-0 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-400 text-slate-700 font-bold text-xs shadow-sm flex flex-col items-center justify-center min-w-[86px] sm:min-w-[90px] transition-all"
                >
                  <Star className="w-3.5 h-3.5 text-amber-500 mb-0.5 fill-amber-400" />
                  <span className="text-[11px] leading-tight">Global</span>
                  <span className="text-[11px] leading-tight">Season</span>
                </button>
              );
            }

            return (
              <button
                key={round.id}
                onClick={() => setSelectedRound(round)}
                className="snap-start shrink-0 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-xs shadow-sm flex flex-col items-center justify-center min-w-[82px] sm:min-w-[85px] transition-all"
              >
                <span className="text-[10px] text-slate-400">{round.season}</span>
                <span className="text-xs font-bold text-slate-700">{round.name}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-400">HISTORY</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Actions Row (Round Only toggle + PNG & Share buttons) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {/* Toggle Round Only */}
        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={roundOnly}
            onClick={() => setRoundOnly(!roundOnly)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
              roundOnly ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                roundOnly ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Round Only
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportPNG}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider transition-colors"
            title="Download Standings Table as PNG Image"
          >
            {exportSuccess ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Saved!</span>
              </>
            ) : (
              <>
                <Image className="w-3.5 h-3.5 text-slate-600" />
                <span>{isExporting ? 'Exporting...' : 'PNG'}</span>
              </>
            )}
          </button>

          <button
            onClick={onShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Main Standings Table Card */}
      <div
        ref={tableRef}
        className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
      >
        {/* Table Card Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm">
              <img
                src={brand?.logoUrl || '/ebf-logo.jpg'}
                alt="EBF Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">League</div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                {selectedLeague.code}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-slate-800">
              {selectedRound.name || 'Round 5'}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              Season {selectedSeason}
            </div>
          </div>
        </div>

        {/* Scrollable Table Content (Sticky Team column on mobile) */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/60">
                <th className="py-3 px-2.5 sm:px-4 w-9 sm:w-12 text-center sticky left-0 bg-slate-50 z-10">#</th>
                <th className="py-3 px-2.5 sm:px-4 min-w-[145px] sm:min-w-[200px] sticky left-9 sm:static bg-slate-50 sm:bg-transparent z-10 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)] sm:shadow-none">Team</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">GP</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">W</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">L</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">PF</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">PA</th>
                <th className="py-3 px-2.5 sm:px-3 text-center">PD</th>
                <th className="py-3 px-3 sm:px-4 text-center">Form</th>
                <th className="py-3 px-3 sm:px-4 text-center font-extrabold text-slate-600">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
              {sortedTeams.map((team, index) => {
                const rank = index + 1;
                const isTopThree = rank <= 3;

                return (
                  <tr
                    key={team.id}
                    className="hover:bg-blue-50/40 transition-colors group bg-white"
                  >
                    {/* Rank */}
                    <td className="py-3 sm:py-3.5 px-2.5 sm:px-4 text-center font-bold sticky left-0 bg-white group-hover:bg-blue-50/40 z-10">
                      <span className={isTopThree ? 'text-amber-500 font-extrabold' : 'text-slate-400'}>
                        {rank}
                      </span>
                    </td>

                    {/* Team Name & Crest */}
                    <td className="py-3 sm:py-3.5 px-2.5 sm:px-4 sticky left-9 sm:static bg-white group-hover:bg-blue-50/40 z-10 shadow-[2px_0_6px_-2px_rgba(0,0,0,0.06)] sm:shadow-none">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="sm" />
                        <span className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate max-w-[115px] sm:max-w-none">
                          {team.name}
                        </span>
                      </div>
                    </td>

                    {/* GP (Games Played) */}
                    <td className="py-3.5 px-3 text-center text-slate-600 font-semibold">
                      {team.gp}
                    </td>

                    {/* W (Wins) */}
                    <td className="py-3.5 px-3 text-center text-slate-800 font-semibold">
                      {team.w}
                    </td>

                    {/* L (Losses) */}
                    <td className="py-3.5 px-3 text-center text-slate-800 font-semibold">
                      {team.l}
                    </td>

                    {/* PF (Points For) */}
                    <td className="py-3.5 px-3 text-center text-slate-600">
                      {team.pf}
                    </td>

                    {/* PA (Points Against) */}
                    <td className="py-3.5 px-3 text-center text-slate-600">
                      {team.pa}
                    </td>

                    {/* PD (Point Difference) */}
                    <td className="py-3.5 px-3 text-center font-semibold">
                      <span className={team.pd > 0 ? 'text-emerald-600' : team.pd < 0 ? 'text-rose-500' : 'text-slate-500'}>
                        {team.pd > 0 ? `+${team.pd}` : team.pd}
                      </span>
                    </td>

                    {/* Form Indicators (Vertical bars matching screenshot) */}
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

                    {/* PTS */}
                    <td className="py-3.5 px-4 text-center font-extrabold text-slate-900 text-sm sm:text-base">
                      {team.pts}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-medium">
          <div>GP: Games Played • W: Wins • L: Losses • PF: Points For • PA: Points Against • PD: Point Diff • PTS: Points</div>
          <div className="text-slate-400">Official Ethiopian Basketball Federation Format</div>
        </div>
      </div>

    </div>
  );
}
