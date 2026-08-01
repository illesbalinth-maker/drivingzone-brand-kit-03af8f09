import { defaultContent } from "./default-content";
import { LOCALES, type LocalizedContent, type SiteContent } from "@/lib/content-types";

function clone(doc: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(doc)) as SiteContent;
}

/**
 * Baked-in bilingual document. Both languages start from the same Hungarian
 * copy (same images and structure); the client translates the Romanian
 * version from the admin panel.
 */
export const defaultBundle: LocalizedContent = Object.fromEntries(
  LOCALES.map((l) => [l, clone(defaultContent)]),
) as LocalizedContent;
