# Trivia Board

A customizable trivia board game. The host picks how many subjects (columns)
and how many questions per subject (rows), fills in the clues, and runs the
game in a browser.

It is **serverless**: the whole game runs in the browser, and boards are
saved in the browser too. There is no backend to run or pay for.

## Play it

**Online:** https://beecha.github.io/jeopardy-game/. Nothing to install.

**Offline, from your own copy:** you need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/beecha/jeopardy-game.git
cd jeopardy-game
npm install      # downloads React and Vite into node_modules/
npm start        # starts the game and opens your browser
```

Boards are saved per browser and per address, so a board made on the online
version won't appear in your local copy. Use **Export board** and
**Import board** to move boards between them.

## Commands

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

1. **Board editor** (done): pick the size, name subjects, write clues and answers.
2. **Play screen** (done): open a tile, reveal the answer, keep team scores.
3. **Save and load** (done): saves automatically in the browser; export and import boards as `.json` files.
   Try importing [`samples/sample-board.json`](samples/sample-board.json).
4. **Publish to GitHub Pages**: automatic test-and-deploy with GitHub Actions.
5. Host view and audience view: a second window for the projector, kept in
   sync with the host's window without a server.
6. Optional: keyboard buzzers. Each team gets a key, and the first press locks the others out.

See [LEARNING.md](LEARNING.md) for what each stage teaches.
