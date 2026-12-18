// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, renameSubject, updateClue, setTitle } from './board.js';
import { createGame, openClue, markTeam, closeClue, RIGHT } from './game.js';
import {
  STORAGE_KEY,
  validateBoard,
  boardToJson,
  boardFromJson,
  fileNameFor,
  loadState,
  saveState,
  clearState,
} from './storage.js';

// A stand-in for the browser's localStorage, built on a Map.
function fakeStorage(initial = {}) {
  const items = new Map(Object.entries(initial));
  return {
    getItem: (key) => (items.has(key) ? items.get(key) : null),
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: (key) => items.delete(key),
  };
}

function sampleBoard() {
  let board = setTitle(createBoard(2, 2), 'Friday Trivia');
  board = renameSubject(board, 0, 'Science');
  board = updateClue(board, 0, 0, { question: 'H2O?', answer: 'Water' });
  return board;
}

// ---------- Files ----------

test('a board survives export then import unchanged', () => {
  const board = sampleBoard();
  const result = boardFromJson(boardToJson(board));
  assert.deepEqual(result, { ok: true, board });
});

test('import accepts a bare board without the file wrapper', () => {
  const board = sampleBoard();
  assert.equal(boardFromJson(JSON.stringify(board)).ok, true);
});

test('import refuses text that is not JSON', () => {
  const result = boardFromJson('hello');
  assert.equal(result.ok, false);
  assert.match(result.error, /not valid JSON/);
});

test('import refuses a file from a newer version', () => {
  const text = JSON.stringify({ type: 'trivia-board', version: 99, board: sampleBoard() });
  assert.match(boardFromJson(text).error, /newer version/);
});

test('import explains exactly what is wrong', () => {
  const board = sampleBoard();
  board.subjects[1].clues[1].value = 'lots';
  assert.equal(
    validateBoard(board).error,
    'Subject 2, clue 2: points must be a number of 0 or more.',
  );

  const uneven = sampleBoard();
  uneven.subjects[1].clues.pop();
  assert.match(validateBoard(uneven).error, /Every subject needs the same number/);

  const tooBig = createBoard(1, 1);
  tooBig.subjects = Array(9).fill(tooBig.subjects[0]);
  assert.match(validateBoard(tooBig).error, /1 to 8 subjects; this one has 9/);
});

test('import drops fields the app does not know about', () => {
  const board = sampleBoard();
  board.secret = 'x';
  board.subjects[0].clues[0].color = 'red';
  const clean = validateBoard(board).board;
  assert.equal('secret' in clean, false);
  assert.equal('color' in clean.subjects[0].clues[0], false);
});

test('the sample board in samples/ imports cleanly', async () => {
  const { readFile } = await import('node:fs/promises');
  const text = await readFile(new URL('../samples/sample-board.json', import.meta.url), 'utf8');
  const result = boardFromJson(text);
  assert.equal(result.ok, true, result.error);
  assert.equal(result.board.subjects.length, 4);
});

test('fileNameFor turns the title into a safe file name', () => {
  assert.equal(fileNameFor(setTitle(createBoard(1, 1), 'Friday Trivia!')), 'friday-trivia.json');
  assert.equal(fileNameFor(createBoard(1, 1)), 'trivia-board.json');
});

// ---------- Browser storage ----------

test('nothing saved yet loads as null', () => {
  assert.equal(loadState(fakeStorage()), null);
});

test('board, game and mode are saved and loaded back', () => {
  const storage = fakeStorage();
  const board = sampleBoard();
  let game = openClue(createGame(3), 0, 0);
  game = markTeam(game, 2, RIGHT);
  game = closeClue(game);

  assert.equal(saveState(storage, { board, game, mode: 'play' }), true);
  assert.deepEqual(loadState(storage), { board, game, mode: 'play' });
});

test('broken or old saves are ignored instead of crashing', () => {
  assert.equal(loadState(fakeStorage({ [STORAGE_KEY]: '{not json' })), null);
  assert.equal(loadState(fakeStorage({ [STORAGE_KEY]: '{"version":0}' })), null);
});

test('a bad saved game is dropped but the board is kept', () => {
  const board = sampleBoard();
  const storage = fakeStorage();
  saveState(storage, { board, game: { teams: 'nope' }, mode: 'play' });
  assert.deepEqual(loadState(storage), { board, game: null, mode: 'edit' });
});

test('an open clue that no longer exists is closed on load', () => {
  const board = sampleBoard();
  const storage = fakeStorage();
  saveState(storage, { board, game: openClue(createGame(), 5, 5), mode: 'play' });
  assert.equal(loadState(storage).game.open, null);
});

test('saving reports failure when storage is blocked', () => {
  const blocked = {
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(saveState(blocked, { board: sampleBoard(), game: null, mode: 'edit' }), false);
});

test('clearState forgets the save', () => {
  const storage = fakeStorage();
  saveState(storage, { board: sampleBoard(), game: null, mode: 'edit' });
  clearState(storage);
  assert.equal(loadState(storage), null);
});
