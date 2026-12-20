import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";

import { isAllowedEditor } from "../submission-validation";
import { setResponseHeader } from "@tanstack/react-start/server";
import { supabaseFetch } from "./fetch";

function env(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value && value.length > 0) return value;
  }
  return undefined;
}

/**
 * Verifies the caller's Supabase session and that they are an allowed editor.
 *
 * Editors are listed in the server-only `ADMIN_EMAILS` environment variable
 * (comma separated). No role tables, no client-side trust.
 */
export const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const url = env("SUPABASE_URL", "VITE_SUPABASE_URL");
  const key = env(
    "SUPABASE_PUBLIC_KEY",
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "VITE_SUPABASE_PUBLIC_KEY",
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "VITE_SUPABASE_ANON_KEY",
  );
  if (!url || !key) throw new Error("A backend nincs beállítva.");

  setResponseHeader("Cache-Control", "private, no-store");
  const request = getRequest();
  const authHeader = request?.headers?.get("authorization") ?? "";
  const token = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) throw new Error("Érvénytelen munkamenet.");

  const supabase = createClient(url, key, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      fetch: supabaseFetch(key),
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    console.warn("Admin Auth verification failed", error?.status ?? "missing user");
    throw new Error("Érvénytelen munkamenet.");
  }


  

 const email = String(user.email ?? "").toLowerCase();
  const allowed = (process.env["ADMIN_EMAILS"] ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowed.length === 0) {
    throw new Error(
      "Nincs beállítva szerkesztő. Add meg az ADMIN_EMAILS környezeti változót a szerveren.",
    );
  }
  if (!isAllowedEditor(email, allowed.join(","))) throw new Error("Ehhez a fiókhoz nincs szerkesztői jogosultság.");

 return next({ context: { email, userId: user.id } });
});
