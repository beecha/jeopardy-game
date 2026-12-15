// Lets the host pick how many subjects (columns) and questions (rows).
//
// The two boxes keep their own "draft" numbers in local state. The board only
// changes when the host presses Apply. That way, typing "1" on the way to
// typing "10" doesn't wipe out rows 2 to 9.
import { useState } from 'react';
import { LIMITS, boardSize, resizeBoard, wouldLoseContent } from '../board.js';

export default function SizeControls({ board, size, onResize }) {
  const [subjects, setSubjects] = useState(size.subjects);
  const [questions, setQuestions] = useState(size.questions);

  const unchanged =
    Number(subjects) === size.subjects && Number(questions) === size.questions;

  function apply(event) {
    event.preventDefault(); // stop the browser from reloading the page on submit
    if (
      wouldLoseContent(board, subjects, questions) &&
      !window.confirm('Making the board smaller will delete some clues you typed. Continue?')
    ) {
      return;
    }
    onResize(subjects, questions);
    // Show the numbers that were really used (resizeBoard keeps them in limits).
    const used = boardSize(resizeBoard(board, subjects, questions));
    setSubjects(used.subjects);
    setQuestions(used.questions);
  }

  return (
    <form className="size-controls" onSubmit={apply}>
      <label>
        Subjects
        <input
          type="number"
          min={LIMITS.minSubjects}
          max={LIMITS.maxSubjects}
          value={subjects}
          onChange={(e) => setSubjects(e.target.value)}
        />
      </label>
      <span aria-hidden="true">×</span>
      <label>
        Questions
        <input
          type="number"
          min={LIMITS.minQuestions}
          max={LIMITS.maxQuestions}
          value={questions}
          onChange={(e) => setQuestions(e.target.value)}
        />
      </label>
      <button type="submit" disabled={unchanged}>
        Apply size
      </button>
    </form>
  );
}
