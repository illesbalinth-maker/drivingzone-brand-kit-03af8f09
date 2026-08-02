import { defaultContent } from "./default-content";
import { defaultContentRo } from "./default-content-ro";
import { type LocalizedContent, type SiteContent } from "@/lib/content-types";

function clone(doc: SiteContent): SiteContent {
  return JSON.parse(JSON.stringify(doc)) as SiteContent;
}

/**
 * Baked-in bilingual document: Hungarian base plus its Romanian translation.
 * Both versions share the same structure and images; the client can refine
 * either language from the admin panel.
 */
export const defaultBundle: LocalizedContent = {
  hu: clone(defaultContent),
  ro: clone(defaultContentRo),
};
