// Edits the one clue that is selected in the grid.
//
// These are "controlled inputs": each box shows the value from props, and
// every keystroke calls onChange. React state is the single source of truth,
// not the text box.
export default function ClueEditor({ subjectName, clue, onChange }) {
  return (
    <section className="clue-editor">
      <h2>
        {subjectName} for {clue.value}
      </h2>

      <label>
        Points
        <input
          type="number"
          min="0"
          step="100"
          value={clue.value}
          onChange={(e) => onChange({ value: Number(e.target.value) })}
        />
      </label>

      <label>
        Clue (what the host reads out)
        <textarea
          rows="3"
          value={clue.question}
          onChange={(e) => onChange({ question: e.target.value })}
        />
      </label>

      <label>
        Correct response
        <input
          value={clue.answer}
          onChange={(e) => onChange({ answer: e.target.value })}
        />
      </label>
    </section>
  );
}
