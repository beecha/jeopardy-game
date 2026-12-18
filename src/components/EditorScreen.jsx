// The editing screen from Stage 1, moved out of App so App can switch
// between this and the play screen.
//
// It doesn't own the board any more: App does, because the play screen
// needs the same board. This is called "lifting state up": when two
// components need the same data, it lives in their closest shared parent.
import { useState } from 'react';
import {
  boardSize,
  resizeBoard,
  setTitle,
  renameSubject,
  updateClue,
  boardProblems,
} from '../board.js';
import SizeControls from './SizeControls.jsx';
import BoardGrid from './BoardGrid.jsx';
import ClueEditor from './ClueEditor.jsx';

export default function EditorScreen({ board, onBoardChange, onPlay, gameInProgress }) {
  // Which cell is selected only matters while editing, so it stays here.
  const [selected, setSelected] = useState({ col: 0, row: 0 });

  const size = boardSize(board);
  const problems = boardProblems(board);

  function handleResize(subjects, questions) {
    onBoardChange(resizeBoard(board, subjects, questions));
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
          onChange={(e) => onBoardChange(setTitle(board, e.target.value))}
        />
        <SizeControls board={board} size={size} onResize={handleResize} />
        <button type="button" className="play-button" onClick={() => onPlay(problems)}>
          {gameInProgress ? 'Resume game ▶' : 'Play ▶'}
        </button>
      </header>

      <BoardGrid
        board={board}
        selected={selected}
        onSelect={setSelected}
        onRenameSubject={(col, name) => onBoardChange(renameSubject(board, col, name))}
      />

      <ClueEditor
        subjectName={board.subjects[selected.col].name || `Subject ${selected.col + 1}`}
        clue={board.subjects[selected.col].clues[selected.row]}
        onChange={(changes) =>
          onBoardChange(updateClue(board, selected.col, selected.row, changes))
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
