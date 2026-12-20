import { createMiddleware } from "@tanstack/react-start";

import { getSupabase, isBackendConfigured } from "./client";

/**
 * Attaches the signed-in user's access token to every server-function call.
 * Registered globally in `src/start.ts`.
 */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (typeof window === "undefined" || !isBackendConfigured) return next();
    const { data, error } = await getSupabase().auth.getSession();
    if (error) throw new Error("A munkamenet nem tölthető be. Jelentkezz be újra.");
    const token = data.session?.access_token;
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  },
);
