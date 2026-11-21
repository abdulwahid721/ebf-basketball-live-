import React, { useState } from 'react';
import { X, Play, Pause, RotateCcw, CheckCircle, Award, Plus, Trash2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import ClubLogo from './ClubLogo';

export default function ScorekeeperModal({
  isOpen,
  onClose,
  matches,
  setMatches,
  teams,
  setTeams,
  onFinishMatch,
  onResetData,
}) {
  if (!isOpen) return null;

  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id || '');
  const activeMatch = matches.find((m) => m.id === selectedMatchId) || matches[0];

  const home = teams.find((t) => t.id === activeMatch?.homeTeamId);
  const away = teams.find((t) => t.id === activeMatch?.awayTeamId);

  const updateScore = (side, amount) => {
    if (!activeMatch) return;
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== activeMatch.id) return m;
        const currentHome = m.homeScore;
        const currentAway = m.awayScore;
        const newHome = side === 'home' ? Math.max(0, currentHome + amount) : currentHome;
        const newAway = side === 'away' ? Math.max(0, currentAway + amount) : currentAway;

        // update active quarter breakdown too
        const qIndex = m.quarter === 'Q1' ? 0 : m.quarter === 'Q2' ? 1 : m.quarter === 'Q3' ? 2 : 3;
        const newQuarters = { ...m.quarters };
        if (newQuarters[side]) {
          newQuarters[side] = [...newQuarters[side]];
          newQuarters[side][qIndex] = Math.max(0, (newQuarters[side][qIndex] || 0) + amount);
        }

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

  const setQuarter = (q) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === activeMatch.id ? { ...m, quarter: q } : m))
    );
  };

  const setStatus = (status) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === activeMatch.id ? { ...m, status } : m))
    );
  };

  const handleFinish = () => {
    if (!activeMatch) return;
    onFinishMatch(activeMatch.id);
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              EBF Live Scorekeeper Panel
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Control match scores, quarters, and automatically update standings
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Match Selector */}
        <div className="mt-5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Select Match to Manage
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {matches.map((m) => {
              const h = teams.find((t) => t.id === m.homeTeamId);
              const a = teams.find((t) => t.id === m.awayTeamId);
              const isSelected = m.id === activeMatch?.id;

              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedMatchId(m.id)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-800">
                    {h?.shortName} vs {a?.shortName}
                    <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                      {m.status} • {m.homeScore} - {m.awayScore}
                    </div>
                  </div>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      m.status === 'LIVE'
                        ? 'bg-emerald-100 text-emerald-700'
                        : m.status === 'FINISHED'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-blue-100 text-blue-700'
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
          <div className="mt-6 space-y-6">
            
            {/* Live Scoreboard Controller */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white text-center shadow-inner">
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
                  <ClubLogo teamId={home?.id} size="md" className="mb-2" />
                  <div className="text-sm sm:text-base font-extrabold truncate max-w-[150px]">{home?.name}</div>
                  <div className="text-4xl sm:text-6xl font-black text-amber-400 mt-1">
                    {activeMatch.homeScore}
                  </div>
                  <div className="flex justify-center space-x-1.5 mt-4">
                    <button
                      onClick={() => updateScore('home', 1)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => updateScore('home', 2)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700"
                    >
                      +2
                    </button>
                    <button
                      onClick={() => updateScore('home', 3)}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 rounded-lg text-xs font-bold text-slate-950"
                    >
                      +3
                    </button>
                    <button
                      onClick={() => updateScore('home', -1)}
                      className="px-2 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-bold text-rose-300"
                    >
                      -1
                    </button>
                  </div>
                </div>

                {/* VS */}
                <div className="text-2xl font-light text-slate-600">VS</div>

                {/* Away */}
                <div className="flex flex-col items-center">
                  <ClubLogo teamId={away?.id} size="md" className="mb-2" />
                  <div className="text-sm sm:text-base font-extrabold truncate max-w-[150px]">{away?.name}</div>
                  <div className="text-4xl sm:text-6xl font-black text-amber-400 mt-1">
                    {activeMatch.awayScore}
                  </div>
                  <div className="flex justify-center space-x-1.5 mt-4">
                    <button
                      onClick={() => updateScore('away', 1)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => updateScore('away', 2)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white border border-slate-700"
                    >
                      +2
                    </button>
                    <button
                      onClick={() => updateScore('away', 3)}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 rounded-lg text-xs font-bold text-slate-950"
                    >
                      +3
                    </button>
                    <button
                      onClick={() => updateScore('away', -1)}
                      className="px-2 py-1 bg-rose-900/60 hover:bg-rose-800 rounded-lg text-xs font-bold text-rose-300"
                    >
                      -1
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Quarter & Status Quick Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Quarter</label>
                <div className="flex space-x-1">
                  {['Q1', 'Q2', 'Q3', 'Q4', 'OT'].map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuarter(q)}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg border ${
                        activeMatch.quarter === q
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5">Match Status</label>
                <div className="flex space-x-1">
                  {['UPCOMING', 'LIVE', 'FINISHED'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatus(st)}
                      className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg border ${
                        activeMatch.status === st
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={handleFinish}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Finish Match & Update Standings</span>
              </button>

              <button
                onClick={onResetData}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors"
                title="Reset sample data back to original screenshot"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Default Data</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
