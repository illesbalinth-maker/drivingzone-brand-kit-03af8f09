import { createServerFn } from "@tanstack/react-start";

import { defaultContent } from "@/content/default-content";
import { defaultBundle } from "@/content/default-bundle";
import { LOCALES, type LocalizedContent, type SiteContent } from "@/lib/content-types";
import { requireAdmin } from "@/lib/supabase/auth-middleware";

/**
 * The whole website document lives in one row of `site_content`
 * (`id = 'site'`, column `doc jsonb`). The document holds one full copy per
 * language (`{ hu: {...}, ro: {...} }`). Reads are public, writes are
 * service-role only and gated by {@link requireAdmin}.
 */
const ROW_ID = "site";

function mergeOne(stored: unknown): SiteContent {
  if (!stored || typeof stored !== "object") return defaultContent;
  const doc = stored as Partial<SiteContent>;
  return {
    ...defaultContent,
    ...doc,
    settings: { ...defaultContent.settings, ...(doc.settings ?? {}) },
  };
}

/** Accepts both the legacy single-language document and the bilingual one. */
function mergeBundle(stored: unknown): LocalizedContent {
  if (!stored || typeof stored !== "object") return defaultBundle;
  const raw = stored as Record<string, unknown>;
  const isBundle = LOCALES.some((l) => raw[l] && typeof raw[l] === "object");

  if (!isBundle) {
    const single = mergeOne(stored);
    return Object.fromEntries(
      LOCALES.map((l) => [l, JSON.parse(JSON.stringify(single)) as SiteContent]),
    ) as LocalizedContent;
  }

  const hu = mergeOne(raw["hu"]);
  return Object.fromEntries(
    LOCALES.map((l) => [
      l,
      raw[l] ? mergeOne(raw[l]) : (JSON.parse(JSON.stringify(hu)) as SiteContent),
    ]),
  ) as LocalizedContent;
}

export const getSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<LocalizedContent> => {
    try {
      const { publicServerClient } = await import("@/lib/supabase/clients.server");
      const db = publicServerClient();
      if (!db) return defaultBundle;

      const { data, error } = await db
        .from("site_content")
        .select("doc")
        .eq("id", ROW_ID)
        .maybeSingle();

      if (error || !data) return defaultBundle;
      return mergeBundle((data as { doc: unknown }).doc);
    } catch {
      // Backend missing or unreachable — the site still renders from code.
      return defaultBundle;
    }
  },
);

export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { doc: LocalizedContent }) => {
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
