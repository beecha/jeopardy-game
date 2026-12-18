// App is the top component. It owns the two things both screens need,
// the board and the game, and decides which screen to show.
//
// Since Stage 3 it also saves them in the browser, so a refresh, a closed
// tab or a restarted laptop picks up exactly where the host left off.
import { useState, useEffect } from 'react';
import { createBoard } from './board.js';
import { createGame } from './game.js';
import { loadState, saveState, clearState } from './storage.js';
import EditorScreen from './components/EditorScreen.jsx';
import PlayScreen from './components/PlayScreen.jsx';

export default function App() {
  // Read the save ONCE, when the app first starts. Passing a function to
  // useState ("lazy initial state") means React only calls it on the first
  // draw, not on every redraw.
  const [saved] = useState(() => loadState(window.localStorage));

  const [board, setBoard] = useState(() => saved?.board ?? createBoard(5, 5));
  const [game, setGame] = useState(() => saved?.game ?? null);
  const [mode, setMode] = useState(() => saved?.mode ?? 'edit');
  const [saveOk, setSaveOk] = useState(true);

  // Save whenever board, game or mode changes.
  // This effect has no cleanup: there's nothing to undo after a save.
  useEffect(() => {
    setSaveOk(saveState(window.localStorage, { board, game, mode }));
  }, [board, game, mode]);

  function handlePlay(problems) {
    if (
      problems.length > 0 &&
      !window.confirm(
        `The board still has ${problems.length} thing(s) to fill in. Play anyway?`,
      )
    ) {
      return;
    }
    // Keep a game that's already going, so Edit → Play doesn't lose scores.
    if (!game) setGame(createGame());
    setMode('play');
  }

  function handleNewGame() {
    if (window.confirm('Start a new game? All scores go back to 0.')) {
      setGame(createGame(game.teams.length));
    }
  }

  // A board from a file replaces this one. The old game's marks point at
  // the old board's tiles, so the game is cleared too.
  function handleImport(importedBoard) {
    setBoard(importedBoard);
    setGame(null);
    setMode('edit');
  }

  function handleStartOver() {
    clearState(window.localStorage);
    setBoard(createBoard(5, 5));
    setGame(null);
    setMode('edit');
  }

  if (mode === 'play' && game) {
    return (
      <PlayScreen
        board={board}
        game={game}
        onGameChange={setGame}
        onEdit={() => setMode('edit')}
        onNewGame={handleNewGame}
      />
    );
  }

  return (
    <EditorScreen
      board={board}
      onBoardChange={setBoard}
      onPlay={handlePlay}
      onImport={handleImport}
      onStartOver={handleStartOver}
      gameInProgress={game !== null}
      saveOk={saveOk}
    />
  );
}
