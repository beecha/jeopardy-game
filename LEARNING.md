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
