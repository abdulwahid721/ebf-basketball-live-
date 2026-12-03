import React, { useState } from 'react';
import {
  X,
  RotateCcw,
  CheckCircle,
  Upload,
  Image as ImageIcon,
  Activity,
  KeyRound,
  AlertCircle,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import ClubLogo from './ClubLogo';
import { resizeImageFile } from '../utils/imageResize';

export default function ScorekeeperModal({
  isOpen,
  onClose,
  matches,
  setMatches,
  teams,
  setTeams,
  brand,
  setBrand,
  onFinishMatch,
  onResetData,
  onPinChange,
}) {
  if (!isOpen) return null;

  const [adminTab, setAdminTab] = useState('matches'); // 'matches' | 'branding'
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id || '');
  const [feedback, setFeedback] = useState(null);
  const [customPin, setCustomPin] = useState(() => localStorage.getItem('ebf_custom_pin') || '1234');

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

  const handleSavePin = () => {
    const trimmed = customPin.trim();
    if (trimmed.length < 4) {
      showFeedback('error', 'PIN must be at least 4 characters.');
      return;
    }
    localStorage.setItem('ebf_custom_pin', trimmed);
    onPinChange?.(trimmed);
    showFeedback('success', 'Official Admin PIN updated & saved!');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-8 shadow-2xl border border-slate-100 max-h-[92vh] sm:max-h-[90vh] overflow-y-auto pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              EBF Admin & Scorekeeper Panel
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Update live match scores or customize league and club logos anytime
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Mode Switcher Tabs */}
        <div className="mt-4 flex space-x-2 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setAdminTab('matches')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'matches'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Live Scorekeeper</span>
          </button>
          <button
            onClick={() => setAdminTab('branding')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              adminTab === 'branding'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Logos & Branding</span>
          </button>
        </div>

        {/* Toast Feedback */}
        {feedback && (
          <div
            className={`mt-4 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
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
                      <ClubLogo teamId={home?.id} logoUrl={home?.logoUrl} size="md" className="mb-2" />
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
                      <ClubLogo teamId={away?.id} logoUrl={away?.logoUrl} size="md" className="mb-2" />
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
                    onClick={() => {
                      onResetData();
                      showFeedback('success', 'All scores, logos & standings reset to defaults.');
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors"
                    title="Reset sample data back to original defaults"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Default Data</span>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Logos & Branding Tab */
          <div className="mt-5 space-y-6">
            
            {/* Main League Logo & Titles */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Main League Logo & Titles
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
                  className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Default</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white border border-slate-200 overflow-hidden shrink-0 shadow-sm flex items-center justify-center">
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
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLeagueLogoUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-slate-400">or paste image URL below</span>
                  </div>

                  <input
                    type="url"
                    placeholder="https://example.com/logo.png or /ebf-logo.jpg"
                    value={brand?.logoUrl?.startsWith('data:') ? '' : brand?.logoUrl || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, logoUrl: e.target.value || '/ebf-logo.jpg' }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Navbar Title</label>
                  <input
                    type="text"
                    value={brand?.navTitle || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, navTitle: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={brand?.subtitle || ''}
                    onChange={(e) => setBrand((prev) => ({ ...prev, subtitle: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Club Logos & Names */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Club Logos & Names ({teams.length} Teams)
                </h3>
                <span className="text-[11px] text-slate-400">
                  Changes apply immediately across Standings, Matches & Rosters
                </span>
              </div>

              <div className="space-y-2.5">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="md" />
                      <div className="flex-1 grid grid-cols-3 gap-2 min-w-0">
                        <input
                          type="text"
                          value={team.name}
                          onChange={(e) => updateTeamField(team.id, 'name', e.target.value)}
                          className="col-span-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          title="Club Name"
                        />
                        <input
                          type="text"
                          maxLength={5}
                          value={team.shortName}
                          onChange={(e) => updateTeamField(team.id, 'shortName', e.target.value.toUpperCase())}
                          className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-700 text-center uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                          title="Short Code"
                        />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleTeamLogoUpload(team.id, e)}
                          className="hidden"
                        />
                      </label>

                      {team.logoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            updateTeamField(team.id, 'logoUrl', '');
                            showFeedback('success', `${team.name} logo reset to built-in crest.`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors"
                          title="Reset to built-in club crest"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Admin PIN */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2.5">
                <KeyRound className="w-4 h-4 text-slate-500 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-800">Official Admin PIN</div>
                  <div className="text-[11px] text-slate-500">Change the PIN used to unlock Admin Panel</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  maxLength={8}
                  value={customPin}
                  onChange={(e) => setCustomPin(e.target.value)}
                  className="w-24 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-center text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition-colors"
                >
                  Save PIN
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
