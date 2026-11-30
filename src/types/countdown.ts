import type { Session } from "@supabase/supabase-js";

export type CountdownStatus = "pre" | "active" | "done";

export interface CountdownSnapshot {
  readonly years: number;
  readonly months: number;
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly status: CountdownStatus;
  readonly progressPercent: number;
  readonly elapsedDays: number;
  readonly totalDays: number;
}

export type AuthState =
  | { readonly kind: "unconfigured" }
  | { readonly kind: "checking" }
  | { readonly kind: "signed_out"; readonly error: string | null }
  | { readonly kind: "signed_in"; readonly session: Session };

export type NotesLoadState =
  | { readonly kind: "idle" }
  | { readonly kind: "loading" }
  | { readonly kind: "ready" }
  | { readonly kind: "error"; readonly message: string };

export type SaveState =
  | { readonly kind: "idle" }
  | { readonly kind: "dirty" }
  | { readonly kind: "saving" }
  | { readonly kind: "saved"; readonly at: string }
  | { readonly kind: "error"; readonly message: string };

export type MagicLinkState =
  | { readonly kind: "idle" }
  | { readonly kind: "sending" }
  | { readonly kind: "sent"; readonly email: string }
  | { readonly kind: "error"; readonly message: string };
