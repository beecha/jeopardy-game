// The board's data and the rules for changing it.
//
// This file has no React in it on purpose. It is plain JavaScript, so we can
// test it with Node's built-in test runner, and later reuse it on the server.
//
// A board looks like this:
// {
//   title: 'Friday Trivia',
//   subjects: [
//     { name: 'Science', clues: [ { value: 100, question: '...', answer: '...' }, ... ] },
//     ...
//   ]
// }
//
// Every function here returns a NEW board and never changes the one it was
// given. React relies on that: it notices a change by seeing a new object.

export const LIMITS = Object.freeze({
  minSubjects: 1,
  maxSubjects: 8,
  minQuestions: 1,
  maxQuestions: 10,
});

const POINT_STEP = 100;

// Keep a number inside [min, max]. Anything that isn't a number becomes min.
export function clamp(value, min, max) {
  const n = Math.trunc(Number(value));
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function blankClue(row) {
  return { value: (row + 1) * POINT_STEP, question: '', answer: '' };
}

function blankSubject(questionCount) {
  return {
    name: '',
    clues: Array.from({ length: questionCount }, (_, row) => blankClue(row)),
  };
}

// A fresh, empty board of subjectCount columns by questionCount rows.
export function createBoard(subjectCount, questionCount) {
  const cols = clamp(subjectCount, LIMITS.minSubjects, LIMITS.maxSubjects);
  const rows = clamp(questionCount, LIMITS.minQuestions, LIMITS.maxQuestions);
  return {
    title: '',
    subjects: Array.from({ length: cols }, () => blankSubject(rows)),
  };
}

export function boardSize(board) {
  return {
    subjects: board.subjects.length,
    questions: board.subjects[0]?.clues.length ?? 0,
  };
}

// Change the grid size but keep everything the host already typed.
// Growing adds blank cells; shrinking drops the extra columns or rows.
export function resizeBoard(board, subjectCount, questionCount) {
  const cols = clamp(subjectCount, LIMITS.minSubjects, LIMITS.maxSubjects);
  const rows = clamp(questionCount, LIMITS.minQuestions, LIMITS.maxQuestions);

  const subjects = Array.from({ length: cols }, (_, col) => {
    const existing = board.subjects[col] ?? blankSubject(0);
    const clues = Array.from(
      { length: rows },
      (_, row) => existing.clues[row] ?? blankClue(row),
    );
    return { ...existing, clues };
  });

  return { ...board, subjects };
}

// How many things has the host typed? (subject names plus started clues)
function filledCount(board) {
  return board.subjects.reduce(
    (sum, subject) =>
      sum +
      (subject.name.trim() ? 1 : 0) +
      subject.clues.filter((clue) => clue.question.trim() || clue.answer.trim()).length,
    0,
  );
}

// Would resizing to this size throw away anything the host typed?
export function wouldLoseContent(board, subjectCount, questionCount) {
  return filledCount(resizeBoard(board, subjectCount, questionCount)) < filledCount(board);
}

export function setTitle(board, title) {
  return { ...board, title };
}

export function renameSubject(board, col, name) {
  const subjects = board.subjects.map((subject, i) =>
    i === col ? { ...subject, name } : subject,
  );
  return { ...board, subjects };
}

// changes is any mix of { value, question, answer }.
export function updateClue(board, col, row, changes) {
  const subjects = board.subjects.map((subject, i) => {
    if (i !== col) return subject;
    const clues = subject.clues.map((clue, j) =>
      j === row ? { ...clue, ...changes } : clue,
    );
    return { ...subject, clues };
  });
  return { ...board, subjects };
}

export function isClueComplete(clue) {
  return clue.question.trim() !== '' && clue.answer.trim() !== '';
}

// What still needs filling in before the board can be played.
// Returns a list of plain-English messages; an empty list means ready.
export function boardProblems(board) {
  const problems = [];
  board.subjects.forEach((subject, col) => {
    const label = subject.name.trim() || `Subject ${col + 1}`;
    if (!subject.name.trim()) problems.push(`Subject ${col + 1} needs a name`);
    const missing = subject.clues.filter((clue) => !isClueComplete(clue)).length;
    if (missing > 0) {
      problems.push(`${label}: ${missing} clue${missing === 1 ? '' : 's'} missing a question or answer`);
    }
  });
  return problems;
}
