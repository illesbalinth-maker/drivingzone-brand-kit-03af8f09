import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseFetch } from "../fetch";

/**
 * Server-only Supabase clients.
 *
 * The `.server.ts` extension makes the bundler refuse any client-side import,
 * so the service role key can never reach the browser. Import this module only
 * from inside a server function handler or a server route handler.
 */

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

/** Anonymous server client — respects RLS, used for public reads during SSR. */
export function publicServerClient(): SupabaseClient | null {
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: supabaseFetch(key) },
  });
}

/** Service role client — bypasses RLS. Only for verified privileged writes. */
export function adminServerClient(): SupabaseClient {
  const url = env("SUPABASE_URL");
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    throw new Error(
      "Hiányzó szerveroldali környezeti változó: SUPABASE_URL és/vagy SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: supabaseFetch(key) },
  });
}
