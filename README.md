# Trivia Board

A customizable trivia board game. The host picks how many subjects (columns)
and how many questions per subject (rows), fills in the clues, and runs the
game from a laptop browser. No internet or account needed.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone <this repo's URL>
cd trivia-board
npm install      # downloads React and Vite into node_modules/
npm start        # starts the game and opens your browser
```

## Commands

| Command | What it does |
|---|---|
| `npm start` | Run the game and open the browser |
| `npm run dev` | Run the game without opening the browser |
| `npm test` | Run the tests for the board logic |
| `npm run build` | Make the final files in `dist/` |
| `npm run preview` | Serve the `dist/` build locally to check it |

## Roadmap

1. **Board editor** (done): pick the size, name subjects, write clues and answers.
2. **Play screen** (done): open a tile, reveal the answer, keep team scores.
3. **Save and load** (done): saves automatically in the browser; export and import boards as `.json` files.
   Try importing [`samples/sample-board.json`](samples/sample-board.json).
4. Node.js (Express) server that saves boards as files.
5. Host view and audience view in separate windows.
6. Optional: players buzz in from their phones over Wi-Fi.

See [LEARNING.md](LEARNING.md) for what each stage teaches.
