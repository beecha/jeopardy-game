// The full-screen card for the open clue.
//
// Step 1: the host reads the clue.  Step 2: Show answer.
// Step 3: mark each team ✓ (gains the points) or ✗ (loses them).
// Step 4: Back to board.
//
// Keyboard: Space or Enter shows the answer, Escape goes back to the board.
import { useEffect } from 'react';
import { RIGHT, WRONG } from '../game.js';

export default function ClueCard({
  subjectName,
  clue,
  revealed,
  teams,
  marks,
  onReveal,
  onMark,
  onClose,
}) {
  // useEffect runs code AFTER React has drawn the screen. We use it to
  // listen for key presses on the whole window, which React's onClick-style
  // props can't do on their own.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') {
        onClose();
      } else if ((event.key === ' ' || event.key === 'Enter') && !revealed) {
        event.preventDefault(); // stop Space from also scrolling the page
        onReveal();
      }
    }
    window.addEventListener('keydown', handleKey);
    // The function we return is the "cleanup". React runs it before the
    // effect runs again and when the card closes, so we never end up with
    // several listeners stacked up.
    return () => window.removeEventListener('keydown', handleKey);
  }, [revealed, onReveal, onClose]); // re-run when any of these change

  return (
    <div className="clue-overlay" role="dialog" aria-modal="true" aria-label={`${subjectName} for ${clue.value}`}>
      <div className="clue-card">
        <p className="clue-card-heading">
          {subjectName} · {clue.value.toLocaleString()}
        </p>

        <p className="clue-card-question">{clue.question || '(No clue written for this tile)'}</p>

        {revealed ? (
          <>
            <p className="clue-card-answer">{clue.answer || '(No answer written)'}</p>

            <div className="mark-teams">
              {teams.map((team) => (
                <div key={team.id} className="mark-team">
                  <span>{team.name}</span>
                  <button
                    type="button"
                    className={`mark right${marks[team.id] === RIGHT ? ' active' : ''}`}
                    aria-pressed={marks[team.id] === RIGHT}
                    aria-label={`${team.name} right`}
                    onClick={() => onMark(team.id, RIGHT)}
                  >
                    ✓
                  </button>
                  <button
                    type="button"
                    className={`mark wrong${marks[team.id] === WRONG ? ' active' : ''}`}
                    aria-pressed={marks[team.id] === WRONG}
                    aria-label={`${team.name} wrong`}
                    onClick={() => onMark(team.id, WRONG)}
                  >
                    ✗
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <button type="button" className="reveal" onClick={onReveal}>
            Show answer <kbd>Space</kbd>
          </button>
        )}

        <button type="button" className="secondary close-card" onClick={onClose}>
          Back to board <kbd>Esc</kbd>
        </button>
      </div>
    </div>
  );
}
