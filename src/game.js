// The rules for PLAYING a board: teams, which clue is open, who got it right.
//
// Like board.js, this is plain JavaScript with no React, and every function
// returns a new game instead of changing the old one.
//
// A game looks like this:
// {
//   teams: [ { id: 1, name: 'Team 1' }, { id: 2, name: 'Team 2' } ],
//   nextTeamId: 3,
//   results: { '0-2': { 1: 1, 2: -1 } },   // clue at col 0, row 2: team 1 right, team 2 wrong
//   used: ['0-2'],                        // clues already played
//   open: { col: 0, row: 3 } or null,     // the clue on screen right now
//   revealed: false,                      // is the answer showing?
// }
//
// Notice there is NO score stored anywhere. Scores are worked out from
// `results` whenever we need them (see `scores` below). A stored score could
// drift out of step with the results; a calculated one never can.

export const RIGHT = 1;
export const WRONG = -1;
export const MIN_TEAMS = 1;
export const MAX_TEAMS = 20;

// Teams are found by id, not by their position in the list, so removing
// Team 2 doesn't suddenly give Team 3's points to someone else.
export function clueKey(col, row) {
  return `${col}-${row}`;
}

export function createGame(teamCount = 2) {
  const count = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, teamCount));
  const teams = Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Team ${i + 1}`,
  }));
  return {
    teams,
    nextTeamId: count + 1,
    results: {},
    used: [],
    open: null,
    revealed: false,
  };
}

// ---- Teams ----

export function addTeam(game) {
  if (game.teams.length >= MAX_TEAMS) return game;
  const id = game.nextTeamId;
  return {
    ...game,
    teams: [...game.teams, { id, name: `Team ${id}` }],
    nextTeamId: id + 1,
  };
}

export function removeTeam(game, teamId) {
  if (game.teams.length <= MIN_TEAMS) return game;
  // Also forget that team's marks, so nothing points at a missing team.
  const results = Object.fromEntries(
    Object.entries(game.results).map(([key, marks]) => {
      const { [teamId]: _removed, ...rest } = marks;
      return [key, rest];
    }),
  );
  return {
    ...game,
    teams: game.teams.filter((team) => team.id !== teamId),
    results,
  };
}

export function renameTeam(game, teamId, name) {
  return {
    ...game,
    teams: game.teams.map((team) => (team.id === teamId ? { ...team, name } : team)),
  };
}

// ---- Playing a clue ----

export function openClue(game, col, row) {
  return { ...game, open: { col, row }, revealed: false };
}

export function revealAnswer(game) {
  if (!game.open) return game;
  return { ...game, revealed: true };
}

// Mark a team RIGHT or WRONG on the open clue.
// Pressing the same mark again takes it back, so a mis-click is easy to undo.
export function markTeam(game, teamId, mark) {
  if (!game.open) return game;
  const key = clueKey(game.open.col, game.open.row);
  const marks = { ...(game.results[key] ?? {}) };
  if (marks[teamId] === mark) {
    delete marks[teamId];
  } else {
    marks[teamId] = mark;
  }
  return { ...game, results: { ...game.results, [key]: marks } };
}

// Put the clue away and remember it was played.
export function closeClue(game) {
  if (!game.open) return game;
  const key = clueKey(game.open.col, game.open.row);
  const used = game.used.includes(key) ? game.used : [...game.used, key];
  return { ...game, used, open: null, revealed: false };
}

export function isUsed(game, col, row) {
  return game.used.includes(clueKey(col, row));
}

export function marksFor(game, col, row) {
  return game.results[clueKey(col, row)] ?? {};
}

// ---- Results ----

// Work out every team's score from the marks and the board's point values.
// Returns { [teamId]: score }.
export function scores(game, board) {
  const totals = Object.fromEntries(game.teams.map((team) => [team.id, 0]));
  for (const [key, marks] of Object.entries(game.results)) {
    const [col, row] = key.split('-').map(Number);
    const clue = board.subjects[col]?.clues[row];
    if (!clue) continue; // the board was made smaller since; ignore old marks
    for (const [teamId, mark] of Object.entries(marks)) {
      if (teamId in totals) totals[teamId] += mark * clue.value;
    }
  }
  return totals;
}

export function isFinished(game, board) {
  return board.subjects.every((subject, col) =>
    subject.clues.every((_, row) => isUsed(game, col, row)),
  );
}

// The team(s) with the highest score. More than one means a tie.
export function leaders(game, board) {
  const totals = scores(game, board);
  const best = Math.max(...game.teams.map((team) => totals[team.id]));
  return game.teams.filter((team) => totals[team.id] === best);
}
