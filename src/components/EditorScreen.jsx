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
import BoardFileButtons from './BoardFileButtons.jsx';

export default function EditorScreen({
  board,
  onBoardChange,
  onPlay,
  onImport,
  onStartOver,
  gameInProgress,
  saveOk,
}) {
  // Which cell is selected only matters while editing, so it stays here.
  const [chosen, setChosen] = useState({ col: 0, row: 0 });

  const size = boardSize(board);
  const problems = boardProblems(board);

  // The board can change size under us (resize, import, start over).
  // If the chosen cell no longer exists, use the first cell instead.
  // This is worked out on every draw, so it can never point at a missing cell.
  const selected =
    chosen.col < size.subjects && chosen.row < size.questions ? chosen : { col: 0, row: 0 };

  function handleResize(subjects, questions) {
    onBoardChange(resizeBoard(board, subjects, questions));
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
        <SizeControls
          // Changing a component's key makes React throw it away and build a
          // fresh one. So when the board's size changes from anywhere (an
          // import, say), the boxes restart with the new numbers.
          key={`${size.subjects}x${size.questions}`}
          board={board}
          size={size}
          onResize={handleResize}
        />
        <button type="button" className="play-button" onClick={() => onPlay(problems)}>
          {gameInProgress ? 'Resume game ▶' : 'Play ▶'}
        </button>
      </header>

      <BoardGrid
        board={board}
        selected={selected}
        onSelect={setChosen}
        onRenameSubject={(col, name) => onBoardChange(renameSubject(board, col, name))}
      />

      <ClueEditor
        subjectName={board.subjects[selected.col].name || `Subject ${selected.col + 1}`}
        clue={board.subjects[selected.col].clues[selected.row]}
        onChange={(changes) =>
          onBoardChange(updateClue(board, selected.col, selected.row, changes))
        }
      />

      <footer className="editor-footer">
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
          <p className={saveOk ? 'save-status' : 'save-status failed'}>
            {saveOk
              ? '✓ Saved in this browser'
              : '⚠ This browser is blocking saving. Use Export board to keep your work.'}
          </p>
        </section>

        <BoardFileButtons
          board={board}
          gameInProgress={gameInProgress}
          onImport={onImport}
          onStartOver={onStartOver}
        />
      </footer>
    </main>
  );
}
