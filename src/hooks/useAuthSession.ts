import { useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured } from "../lib/env";
import { getSupabaseClient } from "../lib/supabase";
import type { AuthState, MagicLinkState } from "../types/countdown";

export interface UseAuthSessionResult {
  readonly authState: AuthState;
  readonly magicLinkState: MagicLinkState;
  readonly sendMagicLink: (email: string) => Promise<void>;
  readonly clearMagicLinkState: () => void;
  readonly signOut: () => Promise<void>;
}

export function useAuthSession(): UseAuthSessionResult {
  const [authState, setAuthState] = useState<AuthState>(() =>
    isSupabaseConfigured ? { kind: "checking" } : { kind: "unconfigured" },
  );
  const [magicLinkState, setMagicLinkState] = useState<MagicLinkState>({
    kind: "idle",
  });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    void getSupabaseClient()
      .then((client) => {
        if (cancelled) {
          return;
        }
        if (!client) {
          setAuthState({ kind: "unconfigured" });
          return;
        }

        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((event, nextSession) => {
          if (cancelled) {
            return;
          }
          if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
            setMagicLinkState({ kind: "idle" });
          }
          setAuthState(
            nextSession
              ? { kind: "signed_in", session: nextSession }
              : { kind: "signed_out", error: null },
          );
        });

        unsubscribe = () => subscription.unsubscribe();

        return client.auth.getSession().then(({ data, error }) => {
          if (cancelled) {
            return;
          }
          if (error) {
            setAuthState({ kind: "signed_out", error: error.message });
            return;
          }
          setAuthState(
            data.session
              ? { kind: "signed_in", session: data.session }
              : { kind: "signed_out", error: null },
          );
        });
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Could not initialize authentication.";
        setAuthState({ kind: "signed_out", error: message });
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const sendMagicLink = useCallback(async (rawEmail: string) => {
    const trimmed = rawEmail.trim();
    if (!trimmed) {
      setMagicLinkState({
        kind: "error",
        message: "Enter an email address to receive a sign-in link.",
      });
      return;
    }

    setMagicLinkState({ kind: "sending" });

    try {
      const client = await getSupabaseClient();
      if (!client) {
        setMagicLinkState({
          kind: "error",
          message: "Private notes are not configured yet.",
        });
        return;
      }

      const { error } = await client.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: window.location.origin },
      });

      if (error) {
        setMagicLinkState({ kind: "error", message: error.message });
        return;
      }

      setMagicLinkState({ kind: "sent", email: trimmed });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Network error while sending sign-in link.";
      setMagicLinkState({ kind: "error", message });
    }
  }, []);

  const clearMagicLinkState = useCallback(() => {
    setMagicLinkState({ kind: "idle" });
  }, []);

  const signOut = useCallback(async () => {
    try {
      const client = await getSupabaseClient();
      if (client) {
        await client.auth.signOut();
      }
    } finally {
      setMagicLinkState({ kind: "idle" });
      setAuthState({ kind: "signed_out", error: null });
    }
  }, []);

  return {
    authState,
    magicLinkState,
    sendMagicLink,
    clearMagicLinkState,
    signOut,
  };
}
