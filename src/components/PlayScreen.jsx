// The game as the room sees it: the board of point values, the scoreboard,
// and the clue card when a tile is open.
import { scores, isUsed, isFinished, leaders, openClue, revealAnswer, markTeam, closeClue, marksFor } from '../game.js';
import Scoreboard from './Scoreboard.jsx';
import ClueCard from './ClueCard.jsx';

export default function PlayScreen({ board, game, onGameChange, onEdit, onNewGame }) {
  // Scores are calculated fresh on every draw, never stored. See game.js.
  const totals = scores(game, board);
  const finished = isFinished(game, board);
  const open = game.open;

  return (
    <main className="app play">
      <header className="app-header">
        <h1 className="game-title">{board.title || 'Trivia Board'}</h1>
        <div className="header-buttons">
          <button type="button" className="secondary" onClick={onEdit}>
            ✎ Edit board
          </button>
          <button type="button" className="secondary" onClick={onNewGame}>
            ↺ New game
          </button>
        </div>
      </header>

      {finished && !open && <WinnerBanner game={game} board={board} totals={totals} />}

      <section className="board-grid" style={{ '--columns': board.subjects.length }}>
        {board.subjects.map((subject, col) => (
          <div key={`name-${col}`} className="subject-heading">
            {subject.name || `Subject ${col + 1}`}
          </div>
        ))}

        {board.subjects[0].clues.map((_, row) =>
          board.subjects.map((subject, col) => {
            const used = isUsed(game, col, row);
            return (
              <button
                key={`tile-${col}-${row}`}
                type="button"
                className={`clue-cell play-tile${used ? ' used' : ''}`}
                onClick={() => onGameChange(openClue(game, col, row))}
                title={used ? 'Already played. Click to reopen and fix scores.' : undefined}
              >
                {/* A used tile goes blank, like on TV, but stays clickable. */}
                {used ? '' : subject.clues[row].value}
              </button>
            );
          }),
        )}
      </section>

      <Scoreboard game={game} totals={totals} onGameChange={onGameChange} />

      {/* && is a common React shortcut: draw the card only when a clue is open. */}
      {open && (
        <ClueCard
          subjectName={board.subjects[open.col].name || `Subject ${open.col + 1}`}
          clue={board.subjects[open.col].clues[open.row]}
          revealed={game.revealed}
          teams={game.teams}
          marks={marksFor(game, open.col, open.row)}
          onReveal={() => onGameChange(revealAnswer(game))}
          onMark={(teamId, mark) => onGameChange(markTeam(game, teamId, mark))}
          onClose={() => onGameChange(closeClue(game))}
        />
      )}
    </main>
  );
}

function WinnerBanner({ game, board, totals }) {
  const top = leaders(game, board);
  const score = totals[top[0].id].toLocaleString();
  return (
    <p className="winner-banner">
      {top.length === 1
        ? `🏆 ${top[0].name} wins with ${score} points!`
        : `🤝 It's a tie between ${top.map((team) => team.name).join(' and ')} at ${score} points!`}
    </p>
  );
}
