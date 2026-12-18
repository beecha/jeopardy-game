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
