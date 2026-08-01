import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseFetch } from "./fetch";

/**
 * Browser-side Supabase client.
 *
 * Reads ONLY public environment variables. The service role key must never be
 * referenced from this file. Both variables are supplied by the deployment
 * environment (Vercel project settings / local `.env`) — nothing is hardcoded.
 */
const URL_ = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const KEY_ = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

/** True when the public Supabase credentials are present in the environment. */
export const isBackendConfigured = Boolean(URL_ && KEY_);

let cached: SupabaseClient | undefined;

/** Returns the browser client, or throws a readable error when unconfigured. */
export function getSupabase(): SupabaseClient {
  if (!URL_ || !KEY_) {
    throw new Error(
      "A backend nincs beállítva. Add meg a VITE_SUPABASE_URL és VITE_SUPABASE_PUBLISHABLE_KEY környezeti változókat.",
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
