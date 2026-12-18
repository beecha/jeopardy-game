// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, resizeBoard } from './board.js';
import {
  RIGHT,
  WRONG,
  MAX_TEAMS,
  createGame,
  addTeam,
  removeTeam,
  renameTeam,
  openClue,
  revealAnswer,
  markTeam,
  closeClue,
  isUsed,
  scores,
  isFinished,
  leaders,
} from './game.js';

// A 2 x 2 board worth 100 and 200 per subject.
const board = createBoard(2, 2);

test('createGame starts with numbered teams and nothing played', () => {
  const game = createGame(3);
  assert.deepEqual(game.teams.map((t) => t.name), ['Team 1', 'Team 2', 'Team 3']);
  assert.deepEqual(scores(game, board), { 1: 0, 2: 0, 3: 0 });
  assert.equal(game.open, null);
});

test('a clue opens hidden, then the answer is revealed', () => {
  let game = openClue(createGame(), 1, 0);
  assert.deepEqual(game.open, { col: 1, row: 0 });
  assert.equal(game.revealed, false);
  game = revealAnswer(game);
  assert.equal(game.revealed, true);
});

test('right adds the points, wrong takes them away', () => {
  let game = openClue(createGame(), 0, 1); // worth 200
  game = markTeam(game, 1, RIGHT);
  game = markTeam(game, 2, WRONG);
  assert.deepEqual(scores(game, board), { 1: 200, 2: -200 });
});

test('pressing the same mark again undoes it', () => {
  let game = openClue(createGame(), 0, 0);
  game = markTeam(game, 1, RIGHT);
  game = markTeam(game, 1, RIGHT);
  assert.deepEqual(scores(game, board), { 1: 0, 2: 0 });
});

test('closing a clue marks it used; reopening keeps its marks', () => {
  let game = openClue(createGame(), 0, 0);
  game = markTeam(game, 1, RIGHT);
  game = closeClue(game);
  assert.equal(isUsed(game, 0, 0), true);
  assert.equal(game.open, null);

  // The host reopens it to fix a mistake: team 1 was actually wrong.
  game = openClue(game, 0, 0);
  game = markTeam(game, 1, WRONG);
  game = closeClue(game);
  assert.deepEqual(scores(game, board), { 1: -100, 2: 0 });
  assert.deepEqual(game.used, ['0-0']); // not listed twice
});

test('the game is finished when every clue is used', () => {
  let game = createGame();
  for (const [col, row] of [[0, 0], [0, 1], [1, 0]]) {
    game = closeClue(openClue(game, col, row));
  }
  assert.equal(isFinished(game, board), false);
  game = closeClue(openClue(game, 1, 1));
  assert.equal(isFinished(game, board), true);
});

test('teams are tracked by id, so removing one keeps the others\' points', () => {
  let game = createGame(3);
  game = openClue(game, 0, 0);
  game = markTeam(game, 3, RIGHT);
  game = removeTeam(game, 2);
  assert.deepEqual(scores(game, board), { 1: 0, 3: 100 });

  game = addTeam(game);
  assert.equal(game.teams.at(-1).id, 4); // ids are never reused
  game = renameTeam(game, 3, 'Owls');
  assert.equal(game.teams.find((t) => t.id === 3).name, 'Owls');
});

test('up to 20 teams can play', () => {
  assert.equal(MAX_TEAMS, 20);
  let game = createGame(19);
  game = addTeam(game);
  assert.equal(game.teams.length, 20);
  assert.equal(game.teams.at(-1).name, 'Team 20');
  assert.equal(createGame(25).teams.length, 20); // asking for more gives 20
});

test('team count stays within the limits', () => {
  let game = createGame(MAX_TEAMS);
  assert.equal(addTeam(game), game);
  game = createGame(1);
  assert.equal(removeTeam(game, 1), game);
});

test('marks on clues removed by a resize are ignored', () => {
  let game = openClue(createGame(), 1, 1);
  game = markTeam(game, 1, RIGHT);
  const smaller = resizeBoard(board, 1, 1);
  assert.deepEqual(scores(game, smaller), { 1: 0, 2: 0 });
});

test('leaders lists the top team, or several on a tie', () => {
  let game = openClue(createGame(), 0, 0);
  assert.equal(leaders(game, board).length, 2); // 0 - 0 tie
  game = markTeam(game, 2, RIGHT);
  assert.deepEqual(leaders(game, board).map((t) => t.name), ['Team 2']);
});
