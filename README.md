# Trivia Board

A customizable trivia board game. The host picks how many subjects (columns)
and how many questions per subject (rows), write your clues and answers ahead
of time, and then runs the game on web browser.

**Play it:** https://beecha.github.io/jeopardy-game/.

It is **serverless**: the whole game runs in the browser, and boards are
saved in the browser too.

## How to set the game

### 1. Before the game: prepare the board

As the host, please fill the clues and answers before sharing the screen. The editor shows
every answer.

1. Open the game and name it.
2. Choose the board size: 1–8 subjects × 1–10 questions per subject, then **Apply size**.
3. Type a name for each subject.
4. Click each tile and fill in its **points**, the **clue** you'll read out, and
   the **correct response**. Filled tiles turn green with a ✓.
5. When the status line says *Board is complete and ready to play*, you're set.
6. Enter your teams or players. Up to 20 max.

Everything saves automatically in your browser. To keep a backup, or to
prepare on another computer, use **Export board** and **Import board**
(boards are `.json` files). Try this sample game I've prepared, import
[`samples/sample-board.json`](samples/sample-board.json).

### 2. Share your screen

Press **Play ▶** first, so the answers are hidden, and *then* share the
browser tab or window with the room. Any screen-sharing method works:
a video call or webcast, Chromecast or another TV cast, a projector, or an
HDMI cable to a TV.

### 3. Run the game

There're no buzzers, therefore please figure out how each team or player will get their turn.

1. Teams will pick a subject and a point value. Click that tile.
2. Read the clue out loud.
3. Players answer out loud, by raising a hand,
   or in whatever order the host chooses. The host decides who answers.
4. Press **Space** (or **Show answer**) to reveal the correct response.
5. Mark each team **✓** (gains the points) or **✗** (loses them). Press the
   same mark again to undo a mistake.
6. Press **Esc** (or **Back to board**). The tile goes blank. A played tile
   can be clicked again to fix its scores.

Rename teams by clicking their name on the scoreboard. Add up to 20 teams
with **+ Add team**. When every tile is played, a banner shows the winner.

**Mid-game tips**
- A refresh or a closed tab doesn't lose the game. It's saved after every click.
- **✎ Edit board** goes back to the editor, where the answers are visible.
  Stop sharing first. **Resume game ▶** returns with the scores intact.
- **↺ New game** keeps the board and resets the scores to 0.

## Run your own copy (optional)

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/beecha/jeopardy-game.git
cd jeopardy-game
npm install      # downloads React and Vite into node_modules/
npm start        # starts the game and opens your browser
```

Boards are saved per browser and per web address, so a board made on the
online version won't appear in a local copy. Use **Export board** and
**Import board** to move boards between them.

| Command | What it does |
|---|---|
| `npm start` | Run the game and open the browser |
| `npm run dev` | Run the game without opening the browser |
| `npm test` | Run the tests for the game logic |
| `npm run build` | Make the final files in `dist/` |
| `npm run preview` | Serve the `dist/` build locally to check it |

## How it's published

Every push to `main` runs [.github/workflows/deploy.yml](.github/workflows/deploy.yml)
on GitHub: install, **run the tests**, build, and publish `dist/` to GitHub Pages.
If a test fails, nothing is published.

## Roadmap

Done:

1. **Board editor**: pick the size, name subjects, write clues and answers.
2. **Play screen**: open a tile, reveal the answer, keep team scores.
3. **Save and load**: saves automatically in the browser; export and import boards as `.json` files.
4. **Published on GitHub Pages**: automatic test-and-deploy with GitHub Actions.

### Future ideas

Not planned yet. These are side notes for later, and all of them can be done
without a server:

- **Host view and audience view.** A second window for the shared screen shows
  only the board and clues, while the host's window keeps the answers and
  scoring controls. The two stay in sync in the same browser with
  `BroadcastChannel`. You could then share your screen while editing, without
  showing the answers. Great if you don't have two monitors.
- **Keyboard buzzers.** Each team gets a key on the host's keyboard, and the
  first press locks the others out. (Phones as buzzers would need a server,
  so that's out of scope.)
- **Timer** for each clue.
- **Wager tiles** and a **final round** where teams bet their points.
- **Works offline** after the first visit (an installable web app).
