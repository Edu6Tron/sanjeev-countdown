import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { DEFAULT_TITLE, MAX_TITLE_LENGTH } from "../lib/time";

interface IdentityHeaderProps {
  readonly title: string;
  readonly canEditTitle: boolean;
  readonly onCommitTitle: (nextTitle: string) => Promise<void>;
}

export function IdentityHeader({
  title,
  canEditTitle,
  onCommitTitle,
}: IdentityHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const skipBlurCommitRef = useRef(false);

  useEffect(() => {
    if (!isEditing) {
      setDraft(title);
    }
  }, [title, isEditing]);

  useEffect(() => {
    if (isEditing) {
      skipBlurCommitRef.current = false;
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraft(title);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    skipBlurCommitRef.current = true;
    setDraft(title);
    setIsEditing(false);
  };

  const commit = () => {
    const normalized = draft.trim() || DEFAULT_TITLE;
    setIsEditing(false);
    setDraft(normalized);

    if (normalized !== title) {
      void onCommitTitle(normalized);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    skipBlurCommitRef.current = true;
    commit();
  };

  const handleBlur = () => {
    if (skipBlurCommitRef.current) {
      skipBlurCommitRef.current = false;
      return;
    }
    commit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    }
  };

  return (
    <header className="identity-header">
      <div className="identity-header__name-group">
        {isEditing && canEditTitle ? (
          <form className="identity-header__form" onSubmit={handleSubmit}>
            <label htmlFor="identity-title-input" className="sr-only">
              Display name
            </label>
            <input
              ref={inputRef}
              id="identity-title-input"
              className="identity-header__input"
              type="text"
              value={draft}
              maxLength={MAX_TITLE_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
            />
            <span className="identity-header__hint">
              Enter to save, Esc to cancel
            </span>
          </form>
        ) : (
          <>
            <h1 className="identity-header__title">{title}</h1>
            {canEditTitle && (
              <button
                type="button"
                className="btn btn--ghost btn--compact"
                onClick={startEditing}
                aria-label="Rename display title"
              >
                Rename
              </button>
            )}
          </>
        )}
      </div>

      <p
        className="identity-header__horizon"
        aria-label="Five-year timeframe in Indian Standard Time"
      >
        <span className="tabular">Jun 16, 2026</span>
        <span className="identity-header__dash" aria-hidden="true">
          —
        </span>
        <span className="tabular">Jun 16, 2031</span>
        <span className="identity-header__tz">IST</span>
      </p>
    </header>
  );
}
