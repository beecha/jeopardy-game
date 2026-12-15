// App is the top component. It OWNS the board: the board lives in its state,
// and every child gets the data and the functions it needs through props.
// Data flows down, changes flow up. This is the core pattern of React.
import { useState } from 'react';
import {
  createBoard,
  boardSize,
  resizeBoard,
  setTitle,
  renameSubject,
  updateClue,
  boardProblems,
} from './board.js';
import SizeControls from './components/SizeControls.jsx';
import BoardGrid from './components/BoardGrid.jsx';
import ClueEditor from './components/ClueEditor.jsx';

export default function App() {
  // useState gives back [currentValue, functionToReplaceIt].
  // Calling setBoard with a new board makes React redraw the screen.
  const [board, setBoard] = useState(() => createBoard(5, 5));
  const [selected, setSelected] = useState({ col: 0, row: 0 });

  const size = boardSize(board);
  const problems = boardProblems(board);

  function handleResize(subjects, questions) {
    setBoard(resizeBoard(board, subjects, questions));
    // If the selected cell no longer exists, go back to the first one.
    if (selected.col >= subjects || selected.row >= questions) {
      setSelected({ col: 0, row: 0 });
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <input
          className="title-input"
          placeholder="Name your game"
          value={board.title}
          onChange={(e) => setBoard(setTitle(board, e.target.value))}
        />
        <SizeControls board={board} size={size} onResize={handleResize} />
      </header>

      <BoardGrid
        board={board}
        selected={selected}
        onSelect={setSelected}
        onRenameSubject={(col, name) => setBoard(renameSubject(board, col, name))}
      />

      <ClueEditor
        subjectName={board.subjects[selected.col].name || `Subject ${selected.col + 1}`}
        clue={board.subjects[selected.col].clues[selected.row]}
        onChange={(changes) =>
          setBoard(updateClue(board, selected.col, selected.row, changes))
        }
      />

      <section className="status">
        {problems.length === 0 ? (
          <p className="ready">Board is complete and ready to play.</p>
        ) : (
          <details>
            <summary>{problems.length} thing(s) left to fill in</summary>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </details>
        )}
      </section>
    </main>
  );
}
