// App is the top component. It owns the two things both screens need,
// the board and the game, and decides which screen to show.
//
// There is no "router" library here. With only two screens, a piece of
// state called `mode` and an if/else is all we need.
import { useState } from 'react';
import { createBoard } from './board.js';
import { createGame } from './game.js';
import EditorScreen from './components/EditorScreen.jsx';
import PlayScreen from './components/PlayScreen.jsx';

export default function App() {
  const [board, setBoard] = useState(() => createBoard(5, 5));
  const [game, setGame] = useState(null); // null means no game started yet
  const [mode, setMode] = useState('edit'); // 'edit' or 'play'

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

  if (mode === 'play') {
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
      gameInProgress={game !== null}
    />
  );
}
