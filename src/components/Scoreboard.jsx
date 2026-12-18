// One card per team: an editable name, the score, and a remove button.
import { addTeam, removeTeam, renameTeam, MIN_TEAMS, MAX_TEAMS } from '../game.js';

export default function Scoreboard({ game, totals, onGameChange }) {
  return (
    <section className="scoreboard" aria-label="Scores">
      {game.teams.map((team) => (
        // The key is the team's id, not its position. If Team 2 is removed,
        // React still knows which card belongs to Team 3.
        <div key={team.id} className="team-card">
          <input
            className="team-name"
            aria-label="Team name"
            value={team.name}
            onChange={(e) => onGameChange(renameTeam(game, team.id, e.target.value))}
          />
          <span className={`team-score${totals[team.id] < 0 ? ' negative' : ''}`}>
            {totals[team.id].toLocaleString()}
          </span>
          {game.teams.length > MIN_TEAMS && (
            <button
              type="button"
              className="remove-team"
              aria-label={`Remove ${team.name}`}
              onClick={() => {
                if (window.confirm(`Remove ${team.name} and their points?`)) {
                  onGameChange(removeTeam(game, team.id));
                }
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
      {game.teams.length < MAX_TEAMS && (
        <button type="button" className="secondary add-team" onClick={() => onGameChange(addTeam(game))}>
          + Add team
        </button>
      )}
    </section>
  );
}
