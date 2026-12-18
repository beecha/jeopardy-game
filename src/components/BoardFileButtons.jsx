// Export the board to a .json file, import one, or start over.
//
// Browsers can't write to your disk directly (a web page that could would
// be dangerous). Instead:
// - Export makes a file in memory and "clicks" a download link for it.
// - Import uses a hidden <input type="file">: the HOST picks the file,
//   and the page only gets to read that one file.
import { useRef } from 'react';
import { boardToJson, boardFromJson, fileNameFor } from '../storage.js';

export default function BoardFileButtons({ board, gameInProgress, onImport, onStartOver }) {
  // useRef holds on to a real page element (here, the hidden file input)
  // so we can call its .click() from our own button.
  const fileInput = useRef(null);

  function handleExport() {
    const file = new Blob([boardToJson(board)], { type: 'application/json' });
    const url = URL.createObjectURL(file); // a temporary address for the file
    const link = document.createElement('a');
    link.href = url;
    link.download = fileNameFor(board); // "download" means save, don't open
    link.click();
    URL.revokeObjectURL(url); // free the memory
  }

  async function handleFileChosen(event) {
    const file = event.target.files[0];
    event.target.value = ''; // so picking the same file again still fires
    if (!file) return;

    // Reading a file takes time, so .text() returns a Promise; `await`
    // waits for it without freezing the page.
    const result = boardFromJson(await file.text());
    if (!result.ok) {
      window.alert(`Couldn't import "${file.name}".\n\n${result.error}`);
      return;
    }
    const warning = gameInProgress
      ? 'Replace this board with the imported one? The game in progress and its scores will be cleared.'
      : 'Replace this board with the imported one?';
    if (window.confirm(warning)) onImport(result.board);
  }

  function handleStartOver() {
    if (
      window.confirm(
        'Start over with a blank board? This board and any game in progress will be deleted. Export first if you want to keep it.',
      )
    ) {
      onStartOver();
    }
  }

  return (
    <div className="file-buttons">
      <button type="button" className="secondary" onClick={handleExport}>
        ⭳ Export board
      </button>
      <button type="button" className="secondary" onClick={() => fileInput.current.click()}>
        ⭱ Import board
      </button>
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleFileChosen}
      />
      <button type="button" className="secondary danger" onClick={handleStartOver}>
        Start over
      </button>
    </div>
  );
}
