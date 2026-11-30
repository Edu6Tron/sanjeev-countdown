import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../types/database";
import { isSupabaseConfigured, supabaseConfig } from "./env";

let clientPromise: Promise<SupabaseClient<Database> | null> | null = null;

/**
 * Lazily loads `@supabase/supabase-js` on demand so the public countdown
 * renders without waiting for the auth/database SDK to parse.
 */
export function getSupabaseClient(): Promise<SupabaseClient<Database> | null> {
  if (!isSupabaseConfigured) {
    return Promise.resolve(null);
  }

  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient<Database>(
        supabaseConfig.url,
        supabaseConfig.publishableKey,
        {
          auth: {
            autoRefreshToken: true,
            detectSessionInUrl: true,
            persistSession: true,
          },
        },
      ),
    );
  }

  return clientPromise;
}
