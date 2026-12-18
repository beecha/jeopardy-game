# Learning notes

Notes on why the project is built the way it is. One section per stage.

## Stage 1: setup and the board editor

### The pieces and what each one does

| Piece | Plain-words job | Analogy |
|---|---|---|
| **Node.js** | Runs JavaScript outside the browser, on your computer | Like `sqlcmd` or `psql`: a program that runs code you hand it |
| **npm** | Downloads libraries and runs project commands | A package installer plus a task runner |
| **package.json** | The project's manifest: name, libraries, commands | A recipe card listing ingredients and steps |
| **package-lock.json** | The exact version of every library installed | A pinned bill of materials, so every machine gets the same thing |
| **node_modules/** | The downloaded libraries | The pantry. Never commit it: `npm install` restocks it |
| **React** | Draws the screen from your data and redraws it when the data changes | A view in SQL: you describe the result, it keeps it up to date |
| **Vite** | Dev server and build tool. Turns JSX into plain JavaScript, reloads the page as you save | A compiler plus a local web server |

`dependencies` (React) are needed to run the game. `devDependencies` (Vite)
are only needed by developers to build it.

### How a page load works

1. The browser opens `index.html`. It has one empty `<div id="root">`.
2. That page loads `src/main.jsx`, which tells React to draw `<App />` into the div.
3. `App` draws the other components (`SizeControls`, `BoardGrid`, `ClueEditor`).

### Components, props and state

- A **component** is a function that returns what to show. Its name starts with a capital letter.
- **Props** are a component's inputs, passed like HTML attributes: `<ClueEditor clue={...} />`.
  A component never changes its own props.
- **State** is data a component remembers between redraws: `const [board, setBoard] = useState(...)`.
  Calling `setBoard(newBoard)` tells React to redraw.

**Data flows down, changes flow up.** `App` owns the board. It hands pieces
down as props and hands down functions such as `onChange`. Children call
those functions to ask for a change. Only one place owns the truth, so the
grid and the editor can never disagree.

### Why `board.js` never changes the board in place

Every function in `board.js` returns a new board and leaves the old one alone.
React decides whether to redraw by checking "is this a different object?"
If you changed the old board in place, it would still be the same object and
React might skip the redraw.

It's like an audit trail: you insert a new row version instead of updating
the old one, so you can always tell something changed. The parts that didn't
change are shared, not copied, so it stays cheap.

### Why the logic lives outside React

`board.js` is plain JavaScript with no React in it. That means:

- It's tested with Node's built-in test runner (`npm test`), no browser needed.
- The Node.js server in Stage 4 can reuse the same rules.
- Components stay small: they show things and pass along clicks.

### Controlled inputs

Each text box shows `value={clue.answer}` and reports every keystroke through
`onChange`. React state is the source of truth, not the text box. That's why
typing in the editor immediately updates the check mark on the grid.

### Draft state in SizeControls

The size boxes keep their own draft numbers and only resize the board when
you press **Apply size**. If they resized on every keystroke, typing "10"
would pass through "1" first and delete rows 2–9. When shrinking would delete
typed clues, the app asks first.

### Try it yourself

1. In `src/board.js`, change `POINT_STEP` to `200`. Save and watch the browser update.
   Then run `npm test`: a test fails because it expects 100, 200, …
   Change it back.
2. In `src/styles.css`, change `--cell` to another color.
3. Add a placeholder to the "Correct response" box in `src/components/ClueEditor.jsx`.

## Stage 2: the play screen and scores

### How the host plays

1. Press **Play** in the editor. If clues are missing, the app asks first.
2. Click a tile. The clue fills the screen.
3. Press **Space** (or the button) to show the answer.
4. Mark each team ✓ (gains the tile's points) or ✗ (loses them). Press the same mark again to undo it.
5. Press **Esc** to go back. The tile goes blank but stays clickable, so you can reopen it to fix a score.
6. When every tile is played, a banner names the winner or the tie.

### Switching screens without a router

`App` keeps `mode` in state, `'edit'` or `'play'`, and an `if` picks the screen.
Bigger apps use a *router* library, so each screen gets its own web address
(`/edit`, `/play`). With two screens, that's more machinery than we need.

### Lifting state up

In Stage 1, the board lived in `App` and the editor was drawn inside `App`.
Now there are two screens, and both need the board. The rule: **state lives
in the closest parent shared by everything that needs it.** So `App` owns
`board` and `game`, and each screen gets them through props.

The selected cell is only needed by the editor, so that state moved down into
`EditorScreen`. Keep state as low as it can go, and as high as it must.

### Derived state: scores are calculated, never stored

The game stores *what happened* (`results`: which team was right or wrong on
which clue), not the scores. `scores(game, board)` adds them up every time
the screen draws.

In SQL terms: we keep the transaction rows and compute
`SUM(points)` in a query, instead of keeping a running-balance column that
can drift out of step. That's why undo is easy. Removing a mark is all it
takes, with no "subtract the points back" step to get wrong. It's also why
editing a tile's points mid-game fixes the scores automatically.

### Ids, not positions

Teams have an `id` that never changes and is never reused. Marks point at the
id. If you removed "Team 2" and marks pointed at *positions*, Team 3 would
slide into position 2 and inherit Team 2's points. It's the same reason a
database row gets a primary key instead of being referred to by row number.
React's `key` follows the same idea: `key={team.id}`.

### useEffect: doing things outside React

React draws the screen from state. Listening for key presses on the whole
window is outside that job: it's a *side effect*. `useEffect` runs your code
after React draws:

```jsx
useEffect(() => {
  window.addEventListener('keydown', handleKey);       // set up
  return () => window.removeEventListener('keydown', handleKey); // clean up
}, [revealed, onReveal, onClose]);                     // re-run when these change
```

The returned function is the **cleanup**. React runs it before the effect runs
again and when the card closes. Without it, every redraw would add another
listener, like opening a database connection per request and never closing it.

The list at the end is the **dependency array**. The effect re-runs whenever
something in it changes, so the listener always sees the current `revealed`.
Leave something out, and the listener keeps an old value. That's called a
*stale closure*, one of the most common React bugs.

### Conditional drawing

- `{open && <ClueCard ... />}` draws the card only when a clue is open.
- `{revealed ? <Answer/> : <ShowButton/>}` picks one of two.

### Try it yourself

1. In `ClueCard.jsx`, make the **A** key also show the answer.
2. In `game.js`, add a test first: "a wrong answer costs half the points."
   Watch it fail, then change `scores` to make it pass. (Undo after, or keep it as a house rule!)
3. Remove `onClose` from the `useEffect` dependency array. React will still
   work here, but read the "stale closure" paragraph above and work out why
   it *could* break. Then put it back.

## Stage 3: saving and loading

### What the host gets

- **Auto-save.** Every change is saved in the browser. Refresh, close the tab,
  restart the laptop: the board, the game and the scores are still there.
- **Export board** downloads the board as a `.json` file to keep or share.
  (Only the board, not the game. A board file is like a quiz you hand to
  another host, and their game starts fresh.)
- **Import board** loads one of those files. Try `samples/sample-board.json`.
- **Start over** wipes the save for a blank board.

### localStorage: the browser's small key-value table

`localStorage` is a table with two columns, key and value, that the browser
keeps per website. Values must be text, so we turn objects into text with
`JSON.stringify` and back with `JSON.parse`. The data stays in *this browser
on this laptop*. Another browser, or a private window, has its own separate table.

### The save effect

```jsx
useEffect(() => {
  setSaveOk(saveState(window.localStorage, { board, game, mode }));
}, [board, game, mode]);
```

"Whenever board, game or mode changes, save." This is the second kind of
effect: Stage 2's set up a listener and needed a cleanup; this one just
*syncs React state out to something else* (storage), and needs no cleanup.

In development, React's StrictMode deliberately runs each effect twice
when the app starts, to flush out effects that break if repeated. Saving
twice is harmless, which is exactly what StrictMode is checking.

### Loading once: lazy initial state

```jsx
const [saved] = useState(() => loadState(window.localStorage));
```

Passing a **function** to `useState` means "call this only for the first
draw." Passing `loadState(...)` directly would read and parse storage on
every redraw and then ignore the result. Wasted work.

### Never trust data from outside

A file someone picked, or a save from an older version, could be anything.
`storage.js` checks every field before the app sees it, and rebuilds the board
from scratch so unknown extra fields are dropped. It's the same idea as
validating a CSV before inserting it into a table, instead of letting bad
rows fail halfway through. Errors name the exact spot:
*"Subject 2, clue 3: points must be a number of 0 or more."*

The saved data and the file both carry a **version number**. If the shape ever
changes, the version tells the app which shape it's reading, like a
database migration number.

### Dependency injection, in small

`loadState(storage)` takes the storage as an argument instead of reaching for
`window.localStorage` itself. The browser passes the real thing, and the tests
pass a fake built on a `Map`. That's how `npm test` can test saving without
a browser, and even fake a "storage is full" error.

### Two bugs this stage would have caused, and their fixes

1. **Out-of-range selection.** If cell (column 6) was selected and you imported a
   3-column board, the editor would read a column that doesn't exist and crash.
   Fix: `EditorScreen` works out a safe `selected` on every draw. If the chosen
   cell is gone, it uses the first one. *Derived state again* (Stage 2).
2. **Stale size boxes.** `SizeControls` keeps its own draft numbers, so after
   an import it would still show 5 × 5. Fix: `key={`${subjects}x${questions}`}`.
   When a component's `key` changes, React throws it away and builds a fresh one,
   so its state starts over from the new props.

### Files in the browser

A web page can't write to your disk; that would be a big security hole.
- **Export** builds the file in memory (`Blob`), gives it a temporary address
  (`URL.createObjectURL`), and clicks a hidden download link.
- **Import** uses `<input type="file">`. The *host* picks the file and the
  page may read only that file. `useRef` lets our nicer-looking button click
  the hidden input.
- `await file.text()`: reading takes time, so it returns a *Promise* (a
  "this will be ready soon" ticket). `await` waits for it without freezing the page.

### Try it yourself

1. Open the browser's developer tools (F12) → **Application** → **Local Storage**
   → `http://localhost:5173` (or the address you use). Find the `trivia-board` key and look at your saved game.
2. Export a board, open the `.json` in a text editor, change a clue, and import it.
   Then break it on purpose (make a `value` into `"abc"`) and import it again.
3. Write a test in `storage.test.js` for a board whose title is a number
   (`title: 5`). What should happen? Run `npm test`.

## Change of plan: serverless, on GitHub Pages

The original Stage 4 was an Express (Node.js) server. That's dropped. The
game should be a page anyone can open at `beecha.github.io/jeopardy-game`,
with nothing to run.

### Why this works with no server

`npm run build` turns the React code into plain files: one `index.html`, one
`.js` file and one `.css` file in `dist/`. A browser can run those on its own.
GitHub Pages is a free host that serves files like these. It can't run code
on the server side, and this game doesn't need it to:

| Need | Serverless answer |
|---|---|
| Show the game | Static files on GitHub Pages |
| Remember boards and scores | `localStorage` in the browser (Stage 3) |
| Share a board | Export and Import `.json` files (Stage 3) |
| Projector window (Stage 5) | Two windows of the same browser can talk using `BroadcastChannel` |
| Buzzers (Stage 6) | Keyboard keys, one per team |

What it *can't* do without a server: phones as buzzers, or a board library
shared between different computers. Both need something in the middle that
every device can reach.

### Where Node.js still fits

Node isn't gone. It's the **toolbox**, not the server: it runs Vite to build
the site, runs `npm test`, and on GitHub it runs the same steps to publish.

### Relative asset addresses

`vite.config.js` has `base: './'`. The built page then asks for
`./assets/index.js` (next to me) instead of `/assets/index.js` (from the top
of the site). On Pages the game lives in the `/jeopardy-game/` subfolder, so
the top-of-site address would point at the wrong place and you'd get a blank page.

### The deploy workflow: CI/CD with a test gate

`.github/workflows/deploy.yml` tells GitHub Actions what to do on each push to `main`:

1. Check out the code. 2. Install Node. 3. `npm ci` (install exactly what
`package-lock.json` lists). 4. **`npm test`**. 5. `npm run build`. 6. Publish `dist/`.

If step 4 fails, the run stops and the live site keeps the last good
version. That's the **test gate**: like the after-hours deployment checklist,
except a machine runs it on every push. *CI* (continuous integration) is
"test every change"; *CD* (continuous deployment) is "and ship it if it passes."

Pull requests run the tests too, but never publish, so you see a ✓ or ✗ on
the pull request before you merge.

### One origin for all your Pages

Every `beecha.github.io/...` project shares one *origin* (scheme + host + port),
and `localStorage` is per origin. So all your Pages projects share one storage
table. That's why the save key is the specific `trivia-board`, not something
generic like `data`.
