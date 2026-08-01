import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseFetch } from "./fetch";

/**
 * Server-only Supabase clients.
 *
 * The `.server.ts` extension makes the bundler refuse any client-side import,
 * so the service role key can never reach the browser. Import this module only
 * from inside a server function handler or a server route handler.
 */

function env(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value && value.length > 0) return value;
  }
  return undefined;
}

/** Project URL from either the server-side or the build-time variable. */
export function supabaseUrl(): string | undefined {
  return env("SUPABASE_URL", "VITE_SUPABASE_URL");
}

/** Public (anon / publishable) key under any of its accepted names. */
export function supabasePublicKey(): string | undefined {
  return env(
    "SUPABASE_PUBLIC_KEY",
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "VITE_SUPABASE_PUBLIC_KEY",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_SUPABASE_ANON_KEY",
  );
}

/** Anonymous server client — respects RLS, used for public reads during SSR. */
export function publicServerClient(): SupabaseClient | null {
  const url = supabaseUrl();
  const key = supabasePublicKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: supabaseFetch(key) },
  });
}

/** Service role client — bypasses RLS. Only for verified privileged writes. */
export function adminServerClient(): SupabaseClient {
  const url = supabaseUrl();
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
