import type { KeyboardEvent } from "react";
import { countWords } from "../lib/time";
import type { SaveState } from "../types/countdown";

interface NotesEditorProps {
  readonly note: string;
  readonly accountEmail: string | undefined;
  readonly saveState: SaveState;
  readonly onNoteChange: (nextNote: string) => void;
  readonly onSaveNow: () => Promise<void>;
}

export function NotesEditor({
  note,
  accountEmail,
  saveState,
  onNoteChange,
  onSaveNow,
}: NotesEditorProps) {
  const words = countWords(note);
  const characters = note.length;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      void onSaveNow();
    }
  };

  return (
    <div className="editor-body">
      <label htmlFor="private-journal-textarea" className="sr-only">
        Private notes
      </label>
      <textarea
        id="private-journal-textarea"
        className="journal-textarea"
        value={note}
        onChange={(event) => onNoteChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Write your goals, field notes, decisions, and milestones here. Changes save automatically."
        spellCheck
      />

      {saveState.kind === "error" && (
        <div className="editor-error-bar" role="alert">
          <span className="editor-error-bar__text">{saveState.message}</span>
          <button
            type="button"
            className="btn btn--secondary btn--compact"
            onClick={() => void onSaveNow()}
          >
            Retry save
          </button>
        </div>
      )}

      <div className="journal-footer">
        <div className="journal-footer__counts tabular">
          <span>
            {words.toLocaleString()} {words === 1 ? "word" : "words"}
          </span>
          <span>
            {characters.toLocaleString()}{" "}
            {characters === 1 ? "character" : "characters"}
          </span>
        </div>
        <span className="journal-footer__account">
          Private to {accountEmail ?? "your account"}
        </span>
      </div>
    </div>
  );
}
