import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";

import { supabaseFetch } from "./fetch";

/**
 * Verifies the caller's Supabase session and that they are an allowed editor.
 *
 * Editors are listed in the server-only `ADMIN_EMAILS` environment variable
 * (comma separated). No role tables, no client-side trust.
 */
export const requireAdmin = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("A backend nincs beállítva.");

  const request = getRequest();
  const header = request?.headers?.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) throw new Error("Nincs bejelentkezve.");
  const token = header.slice("Bearer ".length);
  if (token.split(".").length !== 3) throw new Error("Érvénytelen munkamenet.");

  const supabase = createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: supabaseFetch(key),
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  const { data, error } = await supabase.auth.getClaims(token);
  const claims = data?.claims;
  if (error || !claims?.sub) throw new Error("Érvénytelen munkamenet.");

  const email = String(claims["email"] ?? "").toLowerCase();
  const allowed = (process.env["ADMIN_EMAILS"] ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowed.length === 0) {
    throw new Error(
      "Nincs beállítva szerkesztő. Add meg az ADMIN_EMAILS környezeti változót a szerveren.",
    );
  }
  if (!allowed.includes(email)) throw new Error("Ehhez a fiókhoz nincs szerkesztői jogosultság.");

  return next({ context: { email, userId: String(claims.sub) } });
});
