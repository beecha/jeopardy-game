// Saving and loading: to the browser's storage, and to .json files.
//
// The rule for anything that comes from OUTSIDE the running app, whether
// it's a file someone picked or what was saved last week: never trust it.
// It may be from an older version, hand-edited, cut off, or not ours at all.
// So everything is checked here, and the rest of the app only ever sees
// boards and games in exactly the shape board.js and game.js expect.
//
// Still no React here, so all of it is tested with node:test.
import { LIMITS } from './board.js';
import { MIN_TEAMS, MAX_TEAMS, RIGHT, WRONG } from './game.js';

export const STORAGE_KEY = 'trivia-board';
// Bump this if the saved shape ever changes, and teach loadState to
// upgrade (or skip) the old shape. Like a schema migration number.
export const SAVE_VERSION = 1;
export const FILE_TYPE = 'trivia-board';

// ---------- Checking a board ----------

const isText = (value) => typeof value === 'string';
const isWholeNumber = (value) => Number.isInteger(value);

// Returns { ok: true, board } or { ok: false, error: 'plain-English reason' }.
// The board returned is rebuilt from scratch, so unknown extra fields are dropped.
export function validateBoard(data) {
  const fail = (error) => ({ ok: false, error });

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return fail('The file does not contain a board.');
  }
  if (data.title !== undefined && !isText(data.title)) {
    return fail('The board title must be text.');
  }
  const { subjects } = data;
  if (!Array.isArray(subjects)) return fail('The board has no list of subjects.');
  if (subjects.length < LIMITS.minSubjects || subjects.length > LIMITS.maxSubjects) {
    return fail(`A board needs ${LIMITS.minSubjects} to ${LIMITS.maxSubjects} subjects; this one has ${subjects.length}.`);
  }

  const questionCount = subjects[0]?.clues?.length;
  const cleanSubjects = [];

  for (const [col, subject] of subjects.entries()) {
    const where = `Subject ${col + 1}`;
    if (!subject || typeof subject !== 'object') return fail(`${where} is not a subject.`);
    if (!isText(subject.name)) return fail(`${where}: the name must be text.`);
    if (!Array.isArray(subject.clues)) return fail(`${where} has no list of clues.`);
    if (subject.clues.length !== questionCount) {
      return fail(`${where} has ${subject.clues.length} clues, but Subject 1 has ${questionCount}. Every subject needs the same number.`);
    }
    if (questionCount < LIMITS.minQuestions || questionCount > LIMITS.maxQuestions) {
      return fail(`Each subject needs ${LIMITS.minQuestions} to ${LIMITS.maxQuestions} clues; this board has ${questionCount}.`);
    }

    const cleanClues = [];
    for (const [row, clue] of subject.clues.entries()) {
      const at = `${where}, clue ${row + 1}`;
      if (!clue || typeof clue !== 'object') return fail(`${at} is not a clue.`);
      if (typeof clue.value !== 'number' || !Number.isFinite(clue.value) || clue.value < 0) {
        return fail(`${at}: points must be a number of 0 or more.`);
      }
      if (!isText(clue.question)) return fail(`${at}: the clue must be text.`);
      if (!isText(clue.answer)) return fail(`${at}: the answer must be text.`);
      cleanClues.push({ value: clue.value, question: clue.question, answer: clue.answer });
    }
    cleanSubjects.push({ name: subject.name, clues: cleanClues });
  }

  return { ok: true, board: { title: data.title ?? '', subjects: cleanSubjects } };
}

// ---------- Checking a game ----------

// A saved game only ever comes from our own app, so the check is about
// "is this still safe to use?" rather than giving detailed messages.
// Returns the game, or null if it can't be trusted (then a fresh game starts).
export function validateGame(data, board) {
  if (!data || typeof data !== 'object') return null;
  const { teams, nextTeamId, results, used, open, revealed } = data;

  if (!Array.isArray(teams) || teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) return null;
  if (!teams.every((t) => t && isWholeNumber(t.id) && isText(t.name))) return null;
  if (!isWholeNumber(nextTeamId) || teams.some((t) => t.id >= nextTeamId)) return null;
  if (!results || typeof results !== 'object' || Array.isArray(results)) return null;
  for (const marks of Object.values(results)) {
    if (!marks || typeof marks !== 'object') return null;
    if (!Object.values(marks).every((m) => m === RIGHT || m === WRONG)) return null;
  }
  if (!Array.isArray(used) || !used.every(isText)) return null;
  if (typeof revealed !== 'boolean') return null;

  // An open clue must still exist on the board; if not, just close it.
  const openIsValid =
    open &&
    isWholeNumber(open.col) &&
    isWholeNumber(open.row) &&
    board.subjects[open.col]?.clues[open.row] !== undefined;

  return {
    teams: teams.map(({ id, name }) => ({ id, name })),
    nextTeamId,
    results,
    used,
    open: openIsValid ? { col: open.col, row: open.row } : null,
    revealed: openIsValid ? revealed : false,
  };
}

// ---------- Board files (.json) ----------

// The file wraps the board with a label and version, so a file from some
// other program is recognised and refused instead of half-loaded.
export function boardToJson(board) {
  return JSON.stringify({ type: FILE_TYPE, version: SAVE_VERSION, board }, null, 2);
}

// Text from a file → { ok: true, board } or { ok: false, error }.
export function boardFromJson(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'That file is not valid JSON, so it can\'t be a board file.' };
  }
  if (data?.type === FILE_TYPE) {
    if (data.version > SAVE_VERSION) {
      return { ok: false, error: 'That board was made by a newer version of this app. Update the app and try again.' };
    }
    return validateBoard(data.board);
  }
  // Also accept a bare board, e.g. one written by hand.
  return validateBoard(data);
}

// A safe file name from the board's title: "Friday Trivia!" → "friday-trivia.json"
export function fileNameFor(board) {
  const slug = board.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'trivia-board'}.json`;
}

// ---------- Browser storage ----------
//
// `storage` is passed in instead of using window.localStorage directly.
// In the browser App passes localStorage; in tests we pass a fake one.
// (This is called "dependency injection": give a function its tools
// instead of letting it reach out and grab them.)

const MODES = ['edit', 'play'];

// Returns { board, game, mode }, or null if nothing usable was saved.
export function loadState(storage) {
  let data;
  try {
    data = JSON.parse(storage.getItem(STORAGE_KEY));
  } catch {
    return null; // storage blocked, or the saved text is broken
  }
  if (!data || data.version !== SAVE_VERSION) return null;

  const checked = validateBoard(data.board);
  if (!checked.ok) return null;
  const board = checked.board;
  const game = data.game === null ? null : validateGame(data.game, board);
  const mode = MODES.includes(data.mode) && game ? data.mode : 'edit';
  return { board, game, mode };
}

// Returns true if saved. It can fail: private windows, a full disk, or a
// browser setting that blocks storage. The app keeps working either way.
export function saveState(storage, { board, game, mode }) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: SAVE_VERSION, board, game, mode }));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage) {
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do: if storage is blocked, nothing was saved either.
  }
}
