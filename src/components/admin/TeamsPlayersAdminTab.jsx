import React, { useState } from 'react';
import { Plus, Trash2, Upload, UserPlus, Users, Shield } from 'lucide-react';
import ClubLogo from '../ClubLogo';
import { resizeImageFile } from '../../utils/imageResize';

const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'];

export default function TeamsPlayersAdminTab({
  teams,
  setTeams,
  onDeleteTeam,
  showFeedback,
}) {
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '');
  const [showAddTeamForm, setShowAddTeamForm] = useState(false);
  const [showAddPlayerForm, setShowAddPlayerForm] = useState(false);

  // Add Team state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamNameAm, setNewTeamNameAm] = useState('');
  const [newTeamLeague, setNewTeamLeague] = useState('men');
  const [newTeamShort, setNewTeamShort] = useState('');
  const [newTeamCoach, setNewTeamCoach] = useState('');
  const [newTeamArena, setNewTeamArena] = useState('');
  const [newTeamLogo, setNewTeamLogo] = useState('');

  // Add Player state
  const [newPlayerNum, setNewPlayerNum] = useState('10');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerNameAm, setNewPlayerNameAm] = useState('');
  const [newPlayerPos, setNewPlayerPos] = useState('PG');
  const [newPlayerHeight, setNewPlayerHeight] = useState('1.88m');
  const [newPlayerPpg, setNewPlayerPpg] = useState('10.0');
  const [newPlayerRpg, setNewPlayerRpg] = useState('4.0');
  const [newPlayerApg, setNewPlayerApg] = useState('3.0');
  const [newPlayerSpg, setNewPlayerSpg] = useState('1.0');
  const [newPlayerPhoto, setNewPlayerPhoto] = useState('');

  const selectedTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];

  const handleUploadImage = async (file, maxSize, onSuccess) => {
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, maxSize);
      onSuccess(dataUrl);
    } catch (err) {
      showFeedback('error', err.message || 'Could not process image.');
    }
  };

  const handleCreateTeam = (e) => {
    e.preventDefault();
    const cleanName = newTeamName.trim();
    if (!cleanName) {
      showFeedback('error', 'Please enter a club name.');
      return;
    }
    const id = `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const short =
      newTeamShort.trim().toUpperCase() ||
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 3)
        .toUpperCase();

    const newTeam = {
      id,
      leagueId: newTeamLeague,
      name: cleanName,
      nameAm: newTeamNameAm.trim() || undefined,
      shortName: short,
      logoUrl: newTeamLogo || '',
      logoBg: 'bg-blue-700',
      logoColor: 'text-white',
      badge: '🏀',
      gp: 0,
      w: 0,
      l: 0,
      pf: 0,
      pa: 0,
      pd: 0,
      form: [],
      pts: 0,
      coach: newTeamCoach.trim() || 'Head Coach',
      arena: newTeamArena.trim() || 'Addis Ababa Stadium Hall',
      roster: [],
    };

    setTeams((prev) => [...prev, newTeam]);
    setSelectedTeamId(id);
    setNewTeamName('');
    setNewTeamNameAm('');
    setNewTeamShort('');
    setNewTeamCoach('');
    setNewTeamArena('');
    setNewTeamLogo('');
    setShowAddTeamForm(false);
    showFeedback('success', `Added participating club: ${cleanName}`);
  };

  const handleRemoveTeam = (teamId) => {
    if (teams.length <= 2) {
      showFeedback('error', 'At least 2 participating teams are required.');
      return;
    }
    const target = teams.find((t) => t.id === teamId);
    const remaining = teams.filter((t) => t.id !== teamId);
    onDeleteTeam?.(teamId);
    if (selectedTeamId === teamId) {
      setSelectedTeamId(remaining[0]?.id || '');
    }
    showFeedback('success', `Removed ${target?.name || 'team'}.`);
  };

  const updateTeamField = (teamId, field, value) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const updated = { ...t, [field]: value };
        if (field === 'pf' || field === 'pa') {
          updated.pd = (Number(updated.pf) || 0) - (Number(updated.pa) || 0);
        }
        return updated;
      })
    );
  };

  const handleCreatePlayer = (e) => {
    e.preventDefault();
    if (!selectedTeam) return;
    const cleanName = newPlayerName.trim();
    if (!cleanName) {
      showFeedback('error', 'Please enter a player name.');
      return;
    }

    const newPlayer = {
      id: `p-${Date.now().toString(36)}`,
      num: Number(newPlayerNum) || 0,
      name: cleanName,
      nameAm: newPlayerNameAm.trim(),
      pos: newPlayerPos,
      height: newPlayerHeight.trim() || '1.90m',
      ppg: Number(newPlayerPpg) || 0,
      rpg: Number(newPlayerRpg) || 0,
      apg: Number(newPlayerApg) || 0,
      spg: Number(newPlayerSpg) || 0,
      photoUrl: newPlayerPhoto || '',
    };

    setTeams((prev) =>
      prev.map((t) =>
        t.id === selectedTeam.id ? { ...t, roster: [...(t.roster || []), newPlayer] } : t
      )
    );
    setNewPlayerName('');
    setNewPlayerNameAm('');
    setNewPlayerPhoto('');
    setShowAddPlayerForm(false);
    showFeedback('success', `Added ${cleanName} to ${selectedTeam.name}`);
  };

  const updatePlayerField = (teamId, playerId, field, value) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        return {
          ...t,
          roster: (t.roster || []).map((p) =>
            p.id === playerId ? { ...p, [field]: value } : p
          ),
        };
      })
    );
  };

  const removePlayer = (teamId, playerId) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        return {
          ...t,
          roster: (t.roster || []).filter((p) => p.id !== playerId),
        };
      })
    );
    showFeedback('success', 'Player removed from roster.');
  };

  return (
    <div className="mt-5 space-y-6">
      
      {/* Participating Teams Header + Add Team Button */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Participating Teams ({teams.length})</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddTeamForm((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddTeamForm ? 'Close' : 'Add Team'}</span>
          </button>
        </div>

        {/* Add Team Form */}
        {showAddTeamForm && (
          <form
            onSubmit={handleCreateTeam}
            className="p-4 rounded-2xl bg-blue-50/70 dark:bg-slate-800/80 border border-blue-200 dark:border-slate-700 space-y-3 animate-fadeIn"
          >
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
              Add Participating Club
            </div>
            <div>
              <select
                value={newTeamLeague}
                onChange={(e) => setNewTeamLeague(e.target.value)}
                className="w-full sm:w-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
              >
                <option value="men">Men&apos;s League</option>
                <option value="women">Women&apos;s League</option>
                <option value="u20">U-20 Youth League</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Club Name (e.g. Bahir Dar City)"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                className="sm:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                maxLength={5}
                placeholder="Code (e.g. BDR)"
                value={newTeamShort}
                onChange={(e) => setNewTeamShort(e.target.value.toUpperCase())}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold uppercase text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Amharic Name (optional)"
                value={newTeamNameAm}
                onChange={(e) => setNewTeamNameAm(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Head Coach"
                value={newTeamCoach}
                onChange={(e) => setNewTeamCoach(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Home Arena"
                value={newTeamArena}
                onChange={(e) => setNewTeamArena(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50">
                <Upload className="w-3.5 h-3.5 text-blue-600" />
                <span>{newTeamLogo ? 'Logo Selected ✓' : 'Upload Club Logo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleUploadImage(e.target.files?.[0], 160, setNewTeamLogo);
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                Create Team
              </button>
            </div>
          </form>
        )}

        {/* Team Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {teams.map((team) => {
            const isSelected = team.id === selectedTeam?.id;
            return (
              <button
                key={team.id}
                type="button"
                onClick={() => setSelectedTeamId(team.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <ClubLogo teamId={team.id} logoUrl={team.logoUrl} size="xs" />
                <span>{team.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Team Editor + Player Roster Editor */}
      {selectedTeam && (
        <div className="space-y-5">
          {/* Edit Selected Team Details */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-3">
                <ClubLogo teamId={selectedTeam.id} logoUrl={selectedTeam.logoUrl} size="md" />
                <div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                    {selectedTeam.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {(selectedTeam.roster || []).length} Players • {selectedTeam.pts} PTS
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-bold">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleUploadImage(e.target.files?.[0], 160, (dataUrl) => {
                        updateTeamField(selectedTeam.id, 'logoUrl', dataUrl);
                        showFeedback('success', 'Club logo updated!');
                      });
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleRemoveTeam(selectedTeam.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 text-xs font-bold transition-colors"
                  title="Remove participating team"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Team</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Club Name (EN)</label>
                <input
                  type="text"
                  value={selectedTeam.name}
                  onChange={(e) => updateTeamField(selectedTeam.id, 'name', e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Club Name (አማርኛ)</label>
                <input
                  type="text"
                  placeholder="Optional Amharic override"
                  value={selectedTeam.nameAm || ''}
                  onChange={(e) => updateTeamField(selectedTeam.id, 'nameAm', e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Short Code</label>
                <input
                  type="text"
                  maxLength={5}
                  value={selectedTeam.shortName}
                  onChange={(e) => updateTeamField(selectedTeam.id, 'shortName', e.target.value.toUpperCase())}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold uppercase text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Head Coach</label>
                <input
                  type="text"
                  value={selectedTeam.coach || ''}
                  onChange={(e) => updateTeamField(selectedTeam.id, 'coach', e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Home Arena</label>
                <input
                  type="text"
                  value={selectedTeam.arena || ''}
                  onChange={(e) => updateTeamField(selectedTeam.id, 'arena', e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Players & Photos Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Players &amp; Photos ({(selectedTeam.roster || []).length})</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPlayerForm((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{showAddPlayerForm ? 'Close' : 'Add Player'}</span>
              </button>
            </div>

            {/* Add Player Form */}
            {showAddPlayerForm && (
              <form
                onSubmit={handleCreatePlayer}
                className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 space-y-3 animate-fadeIn"
              >
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  Add Player to {selectedTeam.name}
                </div>

                <div className="grid grid-cols-6 gap-2">
                  <div className="col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">#</label>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={newPlayerNum}
                      onChange={(e) => setNewPlayerNum(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-center text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Player Name (EN)</label>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">ስም (Amharic)</label>
                    <input
                      type="text"
                      placeholder="በአማርኛ (Optional)"
                      value={newPlayerNameAm}
                      onChange={(e) => setNewPlayerNameAm(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Pos</label>
                    <select
                      value={newPlayerPos}
                      onChange={(e) => setNewPlayerPos(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-1.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                    >
                      {POSITIONS.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Height</label>
                    <input
                      type="text"
                      value={newPlayerHeight}
                      onChange={(e) => setNewPlayerHeight(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">PPG</label>
                    <input type="number" step="0.1" value={newPlayerPpg} onChange={(e) => setNewPlayerPpg(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">RPG</label>
                    <input type="number" step="0.1" value={newPlayerRpg} onChange={(e) => setNewPlayerRpg(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">APG</label>
                    <input type="number" step="0.1" value={newPlayerApg} onChange={(e) => setNewPlayerApg(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">SPG</label>
                    <input type="number" step="0.1" value={newPlayerSpg} onChange={(e) => setNewPlayerSpg(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50">
                    <Upload className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{newPlayerPhoto ? 'Photo Selected ✓' : 'Upload Player Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadImage(e.target.files?.[0], 128, setNewPlayerPhoto);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                  >
                    Save Player
                  </button>
                </div>
              </form>
            )}

            {/* Existing Players List */}
            <div className="space-y-2.5">
              {(selectedTeam.roster || []).length === 0 ? (
                <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
                  No players on this roster yet. Click <strong>Add Player</strong> above.
                </div>
              ) : (
                (selectedTeam.roster || []).map((player) => (
                  <div
                    key={player.id}
                    className="p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                        {player.photoUrl ? (
                          <img
                            src={player.photoUrl}
                            alt={player.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-xs text-slate-500 dark:text-slate-300 shrink-0">
                            #{player.num}
                          </div>
                        )}

                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={player.num}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'num', Number(e.target.value) || 0)}
                          className="w-12 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1.5 text-xs font-bold text-center text-slate-800 dark:text-slate-100"
                          title="Jersey Number"
                        />
                        <input
                          type="text"
                          value={player.name}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'name', e.target.value)}
                          className="flex-1 min-w-[120px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100"
                          title="Player Name"
                        />
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-bold">
                          <Upload className="w-3 h-3" />
                          <span>Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              handleUploadImage(e.target.files?.[0], 128, (dataUrl) => {
                                updatePlayerField(selectedTeam.id, player.id, 'photoUrl', dataUrl);
                                showFeedback('success', `${player.name}'s photo updated!`);
                              });
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => removePlayer(selectedTeam.id, player.id)}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-600 dark:text-rose-400 transition-colors"
                          title="Remove player"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-6 gap-1.5">
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">POS</label>
                        <select
                          value={player.pos}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'pos', e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                        >
                          {POSITIONS.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">Height</label>
                        <input
                          type="text"
                          value={player.height}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'height', e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">PPG</label>
                        <input
                          type="number"
                          step="0.1"
                          value={player.ppg}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'ppg', Number(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">RPG</label>
                        <input
                          type="number"
                          step="0.1"
                          value={player.rpg}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'rpg', Number(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">APG</label>
                        <input
                          type="number"
                          step="0.1"
                          value={player.apg}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'apg', Number(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold uppercase text-slate-400">SPG</label>
                        <input
                          type="number"
                          step="0.1"
                          value={player.spg}
                          onChange={(e) => updatePlayerField(selectedTeam.id, player.id, 'spg', Number(e.target.value) || 0)}
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
