/**
 * Compute up-to-date FIBA standings dynamically from matches.
 *
 * When full round-by-round matches (Rounds 1..5) exist:
 *  - Global Season: all LIVE and FINISHED matches across all rounds.
 *  - Specific Round (roundOnly = false): cumulative LIVE and FINISHED matches up to selectedRound.id.
 *  - Specific Round (roundOnly = true): only LIVE and FINISHED matches in selectedRound.id.
 *
 * If legacy data only has Round 5 matches (no Round 1..3 records), falls back to team baseline + Round 5 matches.
 */
export function computeStandings(teams, matches, { roundOnly = false, selectedRound = null } = {}) {
  const roundId = selectedRound?.id;
  const isSpecificRound = typeof roundId === 'number';
  const hasFullRoundHistory = matches.some((m) => Number(m.round) === 1);

  const map = new Map();
  teams.forEach((team) => {
    const startFromZero = hasFullRoundHistory || roundOnly;
    map.set(team.id, {
      ...team,
      gp: startFromZero ? 0 : Number(team.gp) || 0,
      w: startFromZero ? 0 : Number(team.w) || 0,
      l: startFromZero ? 0 : Number(team.l) || 0,
      pf: startFromZero ? 0 : Number(team.pf) || 0,
      pa: startFromZero ? 0 : Number(team.pa) || 0,
      pd: startFromZero ? 0 : Number(team.pd) || 0,
      form: startFromZero ? [] : Array.isArray(team.form) ? [...team.form] : [],
      pts: startFromZero ? 0 : Number(team.pts) || 0,
      isLivePlaying: false,
    });
  });

  // Sort matches chronologically by round ascending so Form badges read oldest -> newest cleanly
  const orderedMatches = [...matches].sort((a, b) => (Number(a.round) || 5) - (Number(b.round) || 5));

  orderedMatches.forEach((match) => {
    const isLive = match.status === 'LIVE';
    const isFinished = match.status === 'FINISHED';
    if (!isLive && !isFinished) return;

    const matchRound = Number(match.round) || 5;

    if (hasFullRoundHistory) {
      if (isSpecificRound) {
        if (roundOnly && matchRound !== Number(roundId)) return;
        if (!roundOnly && matchRound > Number(roundId)) return;
      }
    } else {
      if (roundOnly) {
        if (isSpecificRound && matchRound !== Number(roundId)) return;
      } else if (match.countedInBase) {
        return;
      }
    }

    const home = map.get(match.homeTeamId);
    const away = map.get(match.awayTeamId);
    if (!home || !away) return;

    const homeScore = Number(match.homeScore) || 0;
    const awayScore = Number(match.awayScore) || 0;

    if (isLive) {
      home.isLivePlaying = true;
      away.isLivePlaying = true;
    }

    home.gp += 1;
    away.gp += 1;
    home.pf += homeScore;
    home.pa += awayScore;
    away.pf += awayScore;
    away.pa += homeScore;

    if (homeScore > awayScore) {
      home.w += 1;
      home.pts += 2;
      home.form = ['W', ...home.form].slice(0, 5);

      away.l += 1;
      away.pts += 1;
      away.form = ['L', ...away.form].slice(0, 5);
    } else if (awayScore > homeScore) {
      away.w += 1;
      away.pts += 2;
      away.form = ['W', ...away.form].slice(0, 5);

      home.l += 1;
      home.pts += 1;
      home.form = ['L', ...home.form].slice(0, 5);
    } else {
      home.pts += 1;
      away.pts += 1;
    }

    home.pd = home.pf - home.pa;
    away.pd = away.pf - away.pa;
  });

  return Array.from(map.values());
}
