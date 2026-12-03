/**
 * Compute up-to-date FIBA standings from each team's historical baseline
 * plus all active LIVE and FINISHED matches (without double-counting).
 *
 * FIBA points: Win = 2 pts, Loss = 1 pt (tied live game = 1 provisional pt each).
 */
export function computeStandings(teams, matches, { roundOnly = false, selectedRound = null } = {}) {
  const roundId = selectedRound?.id;
  const isSpecificRound = typeof roundId === 'number';

  // Build mutable clones initialized either from baseline or from 0 (when roundOnly is on)
  const map = new Map();
  teams.forEach((team) => {
    map.set(team.id, {
      ...team,
      gp: roundOnly ? 0 : Number(team.gp) || 0,
      w: roundOnly ? 0 : Number(team.w) || 0,
      l: roundOnly ? 0 : Number(team.l) || 0,
      pf: roundOnly ? 0 : Number(team.pf) || 0,
      pa: roundOnly ? 0 : Number(team.pa) || 0,
      pd: roundOnly ? 0 : Number(team.pd) || 0,
      form: roundOnly ? [] : Array.isArray(team.form) ? [...team.form] : [],
      pts: roundOnly ? 0 : Number(team.pts) || 0,
      isLivePlaying: false,
    });
  });

  // Apply every LIVE and FINISHED match
  matches.forEach((match) => {
    const isLive = match.status === 'LIVE';
    const isFinished = match.status === 'FINISHED';
    if (!isLive && !isFinished) return;

    if (roundOnly) {
      if (isSpecificRound && Number(match.round) !== Number(roundId)) return;
    } else if (match.countedInBase) {
      // Historical match already reflected in the team's baseline stats
      return;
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
      // Tied live game: award 1 provisional point each until a team leads
      home.pts += 1;
      away.pts += 1;
    }

    home.pd = home.pf - home.pa;
    away.pd = away.pf - away.pa;
  });

  return Array.from(map.values());
}
