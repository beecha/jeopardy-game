// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LIMITS,
  clamp,
  createBoard,
  boardSize,
  resizeBoard,
  renameSubject,
  updateClue,
  boardProblems,
  wouldLoseContent,
} from './board.js';

test('wouldLoseContent warns only when shrinking drops typed text', () => {
  let board = createBoard(3, 3);
  assert.equal(wouldLoseContent(board, 1, 1), false); // all blank: nothing lost
  board = updateClue(board, 2, 0, { question: 'Q' });
  assert.equal(wouldLoseContent(board, 3, 1), false); // row 0 is kept
  assert.equal(wouldLoseContent(board, 2, 3), true); // column 3 is dropped
});

test('createBoard makes an X by Y grid with point values 100, 200, ...', () => {
  const board = createBoard(3, 4);
  assert.deepEqual(boardSize(board), { subjects: 3, questions: 4 });
  assert.deepEqual(
    board.subjects[0].clues.map((c) => c.value),
    [100, 200, 300, 400],
  );
});

test('createBoard keeps the size inside the limits', () => {
  assert.deepEqual(boardSize(createBoard(0, 99)), {
    subjects: LIMITS.minSubjects,
    questions: LIMITS.maxQuestions,
  });
});

test('clamp turns junk input into the minimum', () => {
  assert.equal(clamp('abc', 1, 8), 1);
  assert.equal(clamp('5', 1, 8), 5);
  assert.equal(clamp(4.7, 1, 8), 4);
});

test('updateClue returns a new board and leaves the old one alone', () => {
  const before = createBoard(2, 2);
  const after = updateClue(before, 1, 0, { question: 'Q', answer: 'A' });
  assert.notEqual(after, before);
  assert.equal(before.subjects[1].clues[0].question, '');
  assert.equal(after.subjects[1].clues[0].question, 'Q');
  // Untouched parts are shared, not copied. This is cheap and React-friendly.
  assert.equal(after.subjects[0], before.subjects[0]);
});

test('resizeBoard keeps what the host typed', () => {
  let board = createBoard(2, 2);
  board = renameSubject(board, 0, 'Science');
  board = updateClue(board, 0, 1, { question: 'H2O?', answer: 'Water' });

  const bigger = resizeBoard(board, 3, 3);
  assert.deepEqual(boardSize(bigger), { subjects: 3, questions: 3 });
  assert.equal(bigger.subjects[0].name, 'Science');
  assert.equal(bigger.subjects[0].clues[1].answer, 'Water');
  assert.equal(bigger.subjects[0].clues[2].value, 300);

  const smaller = resizeBoard(bigger, 1, 2);
  assert.deepEqual(boardSize(smaller), { subjects: 1, questions: 2 });
  assert.equal(smaller.subjects[0].clues[1].answer, 'Water');
});

test('boardProblems lists what is missing, and nothing when ready', () => {
  let board = createBoard(1, 1);
  assert.deepEqual(boardProblems(board), [
    'Subject 1 needs a name',
    'Subject 1: 1 clue missing a question or answer',
  ]);

  board = renameSubject(board, 0, 'Art');
  board = updateClue(board, 0, 0, { question: 'Q', answer: 'A' });
  assert.deepEqual(boardProblems(board), []);
});
