import { formatSavedTime } from "../lib/time";
import type {
  AuthState,
  MagicLinkState,
  NotesLoadState,
  SaveState,
} from "../types/countdown";
import { AuthPanel } from "./AuthPanel";
import { NotesEditor } from "./NotesEditor";

interface PrivateNotesSectionProps {
  readonly authState: AuthState;
  readonly magicLinkState: MagicLinkState;
  readonly loadState: NotesLoadState;
  readonly saveState: SaveState;
  readonly note: string;
  readonly onSendMagicLink: (email: string) => Promise<void>;
  readonly onClearMagicLinkState: () => void;
  readonly onSignOut: () => Promise<void>;
  readonly onNoteChange: (nextNote: string) => void;
  readonly onSaveNow: () => Promise<void>;
  readonly onRetryLoad: () => void;
}

function getStatusText(
  authState: AuthState,
  loadState: NotesLoadState,
  saveState: SaveState,
): { readonly label: string; readonly tone: "muted" | "ok" | "error" } {
  if (authState.kind === "unconfigured") {
    return { label: "Setup pending", tone: "muted" };
  }
  if (authState.kind === "checking") {
    return { label: "Checking session...", tone: "muted" };
  }
  if (authState.kind === "signed_out") {
    return { label: "Signed out", tone: "muted" };
  }
  if (loadState.kind === "loading") {
    return { label: "Loading notes...", tone: "muted" };
  }
  if (loadState.kind === "error") {
    return { label: "Unable to load", tone: "error" };
  }
  switch (saveState.kind) {
    case "dirty":
      return { label: "Unsaved changes", tone: "muted" };
    case "saving":
      return { label: "Saving...", tone: "muted" };
    case "saved":
      return { label: formatSavedTime(saveState.at), tone: "ok" };
    case "error":
      return { label: "Save failed", tone: "error" };
    case "idle":
      return { label: "Auto-saves privately", tone: "muted" };
  }
}

export default function PrivateNotesSection({
  authState,
  magicLinkState,
  loadState,
  saveState,
  note,
  onSendMagicLink,
  onClearMagicLinkState,
  onSignOut,
  onNoteChange,
  onSaveNow,
  onRetryLoad,
}: PrivateNotesSectionProps) {
  const status = getStatusText(authState, loadState, saveState);
  const isSignedIn = authState.kind === "signed_in";
  const showManualSave =
    isSignedIn &&
    loadState.kind === "ready" &&
    (saveState.kind === "dirty" || saveState.kind === "error");

  return (
    <section className="journal-section" aria-labelledby="journal-heading">
      <div className="journal-panel">
        <div className="journal-header">
          <h2 id="journal-heading" className="journal-header__title">
            Private notes
          </h2>

          <div className="journal-header__controls">
            <span
              className={`status-text status-text--${status.tone} tabular`}
              role="status"
              aria-live="polite"
            >
              {status.label}
            </span>

            {showManualSave && (
              <button
                type="button"
                className="btn btn--secondary btn--compact"
                onClick={() => void onSaveNow()}
              >
                Save now
              </button>
            )}

            {isSignedIn && (
              <button
                type="button"
                className="btn btn--ghost btn--compact"
                onClick={() => void onSignOut()}
              >
                Sign out
              </button>
            )}
          </div>
        </div>

        {authState.kind === "unconfigured" && (
          <div className="journal-state">
            <p className="journal-state__title">
              Private notes await configuration
            </p>
            <p className="journal-state__copy">
              The public countdown is live. Add your Supabase URL and
              publishable key to the deployment environment to enable private
              note syncing.
            </p>
          </div>
        )}

        {authState.kind === "checking" && (
          <div className="journal-skeleton" aria-busy="true" aria-label="Loading private notes">
            <div className="skeleton-line skeleton-line--short" />
            <div className="skeleton-line skeleton-line--long" />
            <div className="skeleton-line skeleton-line--medium" />
          </div>
        )}

        {authState.kind === "signed_out" && (
          <AuthPanel
            sessionError={authState.error}
            magicLinkState={magicLinkState}
            onSendMagicLink={onSendMagicLink}
            onClearMagicLinkState={onClearMagicLinkState}
          />
        )}

        {authState.kind === "signed_in" && loadState.kind === "loading" && (
          <div className="journal-skeleton" aria-busy="true" aria-label="Fetching saved notes">
            <div className="skeleton-line skeleton-line--long" />
            <div className="skeleton-line skeleton-line--medium" />
            <div className="skeleton-line skeleton-line--short" />
          </div>
        )}

        {authState.kind === "signed_in" && loadState.kind === "error" && (
          <div className="journal-state" role="alert">
            <p className="journal-state__title">Could not load your notes</p>
            <p className="journal-state__copy">{loadState.message}</p>
            <div className="journal-state__actions">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={onRetryLoad}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {authState.kind === "signed_in" && loadState.kind === "ready" && (
          <NotesEditor
            note={note}
            accountEmail={authState.session.user.email}
            saveState={saveState}
            onNoteChange={onNoteChange}
            onSaveNow={onSaveNow}
          />
        )}
      </div>
    </section>
  );
}
