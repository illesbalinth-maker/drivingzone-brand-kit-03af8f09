import { createServerFn } from "@tanstack/react-start";

import { defaultContent } from "@/content/default-content";
import type { SiteContent } from "@/lib/content-types";
import { requireAdmin } from "@/lib/supabase/auth-middleware";

/**
 * The whole website document lives in one row of `site_content`
 * (`id = 'site'`, column `doc jsonb`). Reads are public, writes are
 * service-role only and gated by {@link requireAdmin}.
 */
const ROW_ID = "site";

function merge(stored: unknown): SiteContent {
  if (!stored || typeof stored !== "object") return defaultContent;
  const doc = stored as Partial<SiteContent>;
  return {
    ...defaultContent,
    ...doc,
    settings: { ...defaultContent.settings, ...(doc.settings ?? {}) },
  };
}

export const getSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteContent> => {
    try {
      const { publicServerClient } = await import("@/lib/supabase/clients.server");
      const db = publicServerClient();
      if (!db) return defaultContent;

      const { data, error } = await db
        .from("site_content")
        .select("doc")
        .eq("id", ROW_ID)
        .maybeSingle();

      if (error || !data) return defaultContent;
      return merge((data as { doc: unknown }).doc);
    } catch {
      // Backend missing or unreachable — the site still renders from code.
      return defaultContent;
    }
  },
);

export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { doc: SiteContent }) => {
    if (!input || typeof input.doc !== "object" || input.doc === null) {
      throw new Error("Hibás tartalom.");
    }
    return input;
  })
  .handler(async ({ data, context }) => {
    const { adminServerClient } = await import("@/lib/supabase/clients.server");
    const { error } = await adminServerClient()
      .from("site_content")
      .upsert(
        { id: ROW_ID, doc: data.doc, updated_by: context.email, updated_at: new Date().toISOString() },
        { onConflict: "id" },
      );
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
