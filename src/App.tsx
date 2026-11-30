import { Suspense, lazy, useCallback, useEffect } from "react";
import { CountdownDisplay } from "./components/CountdownDisplay";
import { IdentityHeader } from "./components/IdentityHeader";
import { useAuthSession } from "./hooks/useAuthSession";
import { useUserNotes } from "./hooks/useUserNotes";

const PrivateNotesSection = lazy(
  () => import("./components/PrivateNotesSection"),
);

function NotesFallback() {
  return (
    <section className="journal-section" aria-label="Loading private notes">
      <div className="journal-panel">
        <div className="journal-header">
          <h2 className="journal-header__title">Private notes</h2>
        </div>
        <div className="journal-skeleton" aria-busy="true">
          <div className="skeleton-line skeleton-line--short" />
          <div className="skeleton-line skeleton-line--long" />
          <div className="skeleton-line skeleton-line--medium" />
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const {
    authState,
    magicLinkState,
    sendMagicLink,
    clearMagicLinkState,
    signOut,
  } = useAuthSession();

  const session = authState.kind === "signed_in" ? authState.session : null;
  const {
    note,
    title,
    loadState,
    saveState,
    updateNote,
    commitTitle,
    saveNow,
    flushIfDirty,
    retryLoad,
  } = useUserNotes(session);

  useEffect(() => {
    document.title = `${title} — 2026–2031 Horizon`;
  }, [title]);

  const handleSignOut = useCallback(async () => {
    await flushIfDirty();
    await signOut();
  }, [flushIfDirty, signOut]);

  return (
    <div className="page-shell">
      <main className="page-container">
        <IdentityHeader
          title={title}
          canEditTitle={session !== null}
          onCommitTitle={commitTitle}
        />

        <CountdownDisplay title={title} />

        <Suspense fallback={<NotesFallback />}>
          <PrivateNotesSection
            authState={authState}
            magicLinkState={magicLinkState}
            loadState={loadState}
            saveState={saveState}
            note={note}
            onSendMagicLink={sendMagicLink}
            onClearMagicLinkState={clearMagicLinkState}
            onSignOut={handleSignOut}
            onNoteChange={updateNote}
            onSaveNow={saveNow}
            onRetryLoad={retryLoad}
          />
        </Suspense>

        <footer className="page-footer">
          <p className="page-footer__copy">
            Started June 16, 2026 at 12:00 AM IST — Ends June 16, 2031 at 12:00
            AM IST
          </p>
        </footer>
      </main>
    </div>
  );
}
