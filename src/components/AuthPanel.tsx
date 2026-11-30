import { useState } from "react";
import type { FormEvent } from "react";
import type { MagicLinkState } from "../types/countdown";

interface AuthPanelProps {
  readonly sessionError: string | null;
  readonly magicLinkState: MagicLinkState;
  readonly onSendMagicLink: (email: string) => Promise<void>;
  readonly onClearMagicLinkState: () => void;
}

export function AuthPanel({
  sessionError,
  magicLinkState,
  onSendMagicLink,
  onClearMagicLinkState,
}: AuthPanelProps) {
  const [email, setEmail] = useState("");
  const isSending = magicLinkState.kind === "sending";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void onSendMagicLink(email);
  };

  if (magicLinkState.kind === "sent") {
    return (
      <div className="journal-state">
        <p className="journal-state__title">Check your inbox</p>
        <p className="journal-state__copy">
          A sign-in link was sent to{" "}
          <strong className="journal-state__em">{magicLinkState.email}</strong>.
          Open it on this device to unlock your private notes.
        </p>
        <div className="journal-state__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => void onSendMagicLink(magicLinkState.email)}
          >
            Resend link
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onClearMagicLinkState}
          >
            Use another email
          </button>
        </div>
      </div>
    );
  }

  const errorMessage =
    magicLinkState.kind === "error" ? magicLinkState.message : sessionError;

  return (
    <div className="journal-state">
      <p className="journal-state__title">Sign in to open your private notes</p>
      <p className="journal-state__copy">
        The countdown is public. Your notes are private to your account and
        unlocked with a one-time email link.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="signin-email" className="sr-only">
          Email address
        </label>
        <input
          id="signin-email"
          className="text-input"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (magicLinkState.kind === "error") {
              onClearMagicLinkState();
            }
          }}
          disabled={isSending}
          required
        />
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSending}
        >
          {isSending ? "Sending link..." : "Send sign-in link"}
        </button>
      </form>

      {errorMessage && (
        <p className="inline-feedback inline-feedback--error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
