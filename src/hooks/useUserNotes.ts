import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient } from "../lib/supabase";
import { DEFAULT_TITLE } from "../lib/time";
import type { NotesLoadState, SaveState } from "../types/countdown";

const AUTOSAVE_DELAY_MS = 800;

export interface UseUserNotesResult {
  readonly note: string;
  readonly title: string;
  readonly loadState: NotesLoadState;
  readonly saveState: SaveState;
  readonly updateNote: (nextNote: string) => void;
  readonly commitTitle: (nextTitle: string) => Promise<void>;
  readonly saveNow: () => Promise<void>;
  readonly flushIfDirty: () => Promise<void>;
  readonly retryLoad: () => void;
}

export function useUserNotes(session: Session | null): UseUserNotesResult {
  const userId = session?.user.id ?? null;

  const [note, setNote] = useState("");
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [loadState, setLoadState] = useState<NotesLoadState>({ kind: "idle" });
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const [reloadNonce, setReloadNonce] = useState(0);

  // Refs hold latest values so debounced / lifecycle flushes never write stale closures.
  const latestNoteRef = useRef(note);
  const latestTitleRef = useRef(title);
  const dirtyRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const saveSequenceRef = useRef(0);

  latestNoteRef.current = note;
  latestTitleRef.current = title;

  const clearPendingDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearPendingDebounce();
    dirtyRef.current = false;

    if (!userId) {
      setNote("");
      setTitle(DEFAULT_TITLE);
      setLoadState({ kind: "idle" });
      setSaveState({ kind: "idle" });
      return;
    }

    let active = true;
    setLoadState({ kind: "loading" });
    setSaveState({ kind: "idle" });

    void getSupabaseClient()
      .then((client) => {
        if (!active) {
          return;
        }
        if (!client) {
          setLoadState({
            kind: "error",
            message: "Private notes are not configured yet.",
          });
          return;
        }

        return client
          .from("user_notes")
          .select("note, title, updated_at")
          .eq("user_id", userId)
          .maybeSingle()
          .then(({ data, error }) => {
            if (!active) {
              return;
            }
            if (error) {
              const message =
                error.code === "42P01"
                  ? "Notes storage still needs its database migration."
                  : error.message;
              setLoadState({ kind: "error", message });
              return;
            }

            const loadedNote = data?.note ?? "";
            const loadedTitle = data?.title?.trim() || DEFAULT_TITLE;

            setNote(loadedNote);
            setTitle(loadedTitle);
            latestNoteRef.current = loadedNote;
            latestTitleRef.current = loadedTitle;
            setLoadState({ kind: "ready" });
            setSaveState(
              data?.updated_at
                ? { kind: "saved", at: data.updated_at }
                : { kind: "idle" },
            );
          });
      })
      .catch((err: unknown) => {
        if (!active) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Could not load your private notes.";
        setLoadState({ kind: "error", message });
      });

    return () => {
      active = false;
    };
  }, [userId, reloadNonce, clearPendingDebounce]);

  const persist = useCallback(
    async (nextNote: string, nextTitle: string) => {
      if (!userId) {
        return;
      }

      clearPendingDebounce();
      const sequence = ++saveSequenceRef.current;
      const normalizedTitle = nextTitle.trim() || DEFAULT_TITLE;
      const updatedAt = new Date().toISOString();

      setSaveState({ kind: "saving" });

      try {
        const client = await getSupabaseClient();
        if (!client) {
          if (sequence === saveSequenceRef.current) {
            setSaveState({
              kind: "error",
              message: "Notes client is unavailable.",
            });
          }
          return;
        }

        const { error } = await client.from("user_notes").upsert(
          {
            user_id: userId,
            note: nextNote,
            title: normalizedTitle,
            updated_at: updatedAt,
          },
          { onConflict: "user_id" },
        );

        if (sequence !== saveSequenceRef.current) {
          return;
        }

        if (error) {
          dirtyRef.current = true;
          setSaveState({ kind: "error", message: error.message });
          return;
        }

        dirtyRef.current = false;
        setSaveState({ kind: "saved", at: updatedAt });
      } catch (err: unknown) {
        if (sequence !== saveSequenceRef.current) {
          return;
        }
        dirtyRef.current = true;
        const message =
          err instanceof Error ? err.message : "Could not save changes.";
        setSaveState({ kind: "error", message });
      }
    },
    [userId, clearPendingDebounce],
  );

  const updateNote = useCallback(
    (nextNote: string) => {
      setNote(nextNote);
      latestNoteRef.current = nextNote;
      dirtyRef.current = true;
      setSaveState({ kind: "dirty" });

      clearPendingDebounce();
      debounceTimerRef.current = window.setTimeout(() => {
        void persist(latestNoteRef.current, latestTitleRef.current);
      }, AUTOSAVE_DELAY_MS);
    },
    [clearPendingDebounce, persist],
  );

  const commitTitle = useCallback(
    async (nextTitle: string) => {
      const normalized = nextTitle.trim() || DEFAULT_TITLE;
      setTitle(normalized);
      latestTitleRef.current = normalized;

      if (userId) {
        dirtyRef.current = true;
        await persist(latestNoteRef.current, normalized);
      }
    },
    [userId, persist],
  );

  const saveNow = useCallback(async () => {
    if (!userId) {
      return;
    }
    await persist(latestNoteRef.current, latestTitleRef.current);
  }, [userId, persist]);

  const flushIfDirty = useCallback(async () => {
    if (!userId || !dirtyRef.current) {
      return;
    }
    await persist(latestNoteRef.current, latestTitleRef.current);
  }, [userId, persist]);

  const retryLoad = useCallback(() => {
    setReloadNonce((count) => count + 1);
  }, []);

  // Flush pending edits if user switches tabs or minimizes the browser; warn if closing while unsaved.
  useEffect(() => {
    if (!userId) {
      return;
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && dirtyRef.current) {
        void persist(latestNoteRef.current, latestTitleRef.current);
      }
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        event.preventDefault();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      clearPendingDebounce();
    };
  }, [userId, persist, clearPendingDebounce]);

  return {
    note,
    title,
    loadState,
    saveState,
    updateNote,
    commitTitle,
    saveNow,
    flushIfDirty,
    retryLoad,
  };
}
