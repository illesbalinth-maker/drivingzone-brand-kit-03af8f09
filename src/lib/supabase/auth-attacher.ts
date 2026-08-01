import { createMiddleware } from "@tanstack/react-start";

import { getSupabase, isBackendConfigured } from "./client";

/**
 * Attaches the signed-in user's access token to every server-function call.
 * Registered globally in `src/start.ts`.
 */
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    if (!isBackendConfigured) return next();
    try {
      const { data } = await getSupabase().auth.getSession();
      const token = data.session?.access_token;
      return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
    } catch {
      return next();
    }
  },
);
