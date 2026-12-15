// The X by Y grid: subject names across the top, one clickable cell per clue.
// This component holds no state of its own. It only shows what it's given
// and reports clicks and typing back up to App.
import { isClueComplete } from '../board.js';

export default function BoardGrid({ board, selected, onSelect, onRenameSubject }) {
  const columns = board.subjects.length;

  return (
    <section
      className="board-grid"
      // A CSS variable tells the grid how many columns to draw.
      style={{ '--columns': columns }}
    >
      {board.subjects.map((subject, col) => (
        <input
          // React needs a "key" on items in a list to keep track of them.
          key={`name-${col}`}
          className="subject-input"
          placeholder={`Subject ${col + 1}`}
          value={subject.name}
          onChange={(e) => onRenameSubject(col, e.target.value)}
        />
      ))}

      {/* The data is stored by column, but a grid draws row by row,
          so we loop over rows first and pick each subject's clue. */}
      {board.subjects[0].clues.map((_, row) =>
        board.subjects.map((subject, col) => {
          const clue = subject.clues[row];
          const isSelected = selected.col === col && selected.row === row;
          const done = isClueComplete(clue);
          return (
            <button
              key={`cell-${col}-${row}`}
              type="button"
              className={`clue-cell${isSelected ? ' selected' : ''}${done ? ' done' : ''}`}
              onClick={() => onSelect({ col, row })}
              title={done ? clue.question : 'Not filled in yet'}
            >
              <span className="clue-value">{clue.value}</span>
              {done && <span className="clue-check" aria-label="filled in">✓</span>}
            </button>
          );
        }),
      )}
    </section>
  );
}
