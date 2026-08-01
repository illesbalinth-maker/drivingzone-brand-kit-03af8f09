import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import type { PageMeta, SiteContent } from "./content-types";
import { getSiteContent } from "./cms.functions";

export type { SiteContent } from "./content-types";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 30_000,
});

export function useSiteContent(): SiteContent {
  return useSuspenseQuery(siteContentQuery).data;
}

/** Read a single site setting with an optional fallback. */
export function setting(content: SiteContent, key: string, fallback = ""): string {
  const v = content.settings[key];
  return v === undefined || v === null || v === "" ? fallback : v;
}

/** Split a multi-line setting into trimmed, non-empty lines. */
export function lines(value: string): string[] {
  return value.split("\n").map((l) => l.trim()).filter(Boolean);
}

const EMPTY_PAGE: PageMeta = {
  id: "",
  slug: "",
  name: "",
  eyebrow: "",
  title: "",
  intro: "",
  meta_title: "",
  meta_description: "",
  sort_order: 0,
};

/** Page metadata by slug, safe when the entry is missing. */
export function pageBySlug(content: SiteContent, slug: string): PageMeta {
  return content.pages.find((p) => p.slug === slug) ?? { ...EMPTY_PAGE, slug };
}
