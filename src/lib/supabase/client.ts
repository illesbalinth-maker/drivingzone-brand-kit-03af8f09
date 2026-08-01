import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseFetch } from "./fetch";

/**
 * Browser-side Supabase client.
 *
 * Reads ONLY public environment variables. The service role key must never be
 * referenced from this file. Both variables are supplied by the deployment
 * environment (Vercel project settings / local `.env`) — nothing is hardcoded.
 *
 * The public key may be provided under any of the common names:
 * `VITE_SUPABASE_PUBLIC_KEY`, `VITE_SUPABASE_PUBLISHABLE_KEY` or
 * `VITE_SUPABASE_ANON_KEY`.
 */
const env = import.meta.env as Record<string, string | undefined>;

function first(...values: (string | undefined)[]): string | undefined {
  return values.find((v) => typeof v === "string" && v.length > 0);
}

const URL_ = first(env["VITE_SUPABASE_URL"]);
const KEY_ = first(
  env["VITE_SUPABASE_PUBLIC_KEY"],
  env["VITE_SUPABASE_PUBLISHABLE_KEY"],
  env["VITE_SUPABASE_ANON_KEY"],
);

/** True when the public Supabase credentials are present in the environment. */
export const isBackendConfigured = Boolean(URL_ && KEY_);

let cached: SupabaseClient | undefined;

/** Returns the browser client, or throws a readable error when unconfigured. */
export function getSupabase(): SupabaseClient {
  if (!URL_ || !KEY_) {
    throw new Error(
      "A backend nincs beállítva. Add meg a VITE_SUPABASE_URL és VITE_SUPABASE_PUBLIC_KEY környezeti változókat.",
    );
  }
  if (!cached) {
    cached = createClient(URL_, KEY_, {
      auth: {
        storage: typeof window !== "undefined" ? window.localStorage : undefined,
        persistSession: true,
        autoRefreshToken: true,
      },
      global: { fetch: supabaseFetch(KEY_) },
    });
  }
  return cached;
}
