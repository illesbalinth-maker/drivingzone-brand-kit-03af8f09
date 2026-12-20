import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { LOCALES, type Locale, type LocalizedContent, type PageMeta, type SiteContent } from "./content-types";
import { visibleContent } from "./content-validation";
import { getSiteContent } from "./cms.functions";
import { useI18n } from "@/i18n/context";

export type { SiteContent } from "./content-types";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 30_000,
});

/** The whole bilingual document (every language version). */
export function useSiteBundle(): LocalizedContent {
  return useSuspenseQuery(siteContentQuery).data;
}

/** Picks one language out of the bilingual document, with Hungarian fallback. */
export function localeContent(
  bundle: LocalizedContent | SiteContent,
  locale: Locale = "hu",
): SiteContent {
  if (isBundle(bundle)) return bundle[locale] ?? bundle.hu;
  return bundle;
}

function isBundle(value: LocalizedContent | SiteContent): value is LocalizedContent {
  return LOCALES.some((l) => Boolean((value as Record<string, unknown>)[l]));
}

/** Content of the language the visitor is currently viewing. */
export function useSiteContent(): SiteContent {
  const { locale } = useI18n();
  return visibleContent(localeContent(useSiteBundle(), locale));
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
export function pageBySlug(
  content: LocalizedContent | SiteContent,
  slug: string,
  locale: Locale = "hu",
): PageMeta {
  const doc = localeContent(content, locale);
  return doc.pages.find((p) => p.slug === slug) ?? { ...EMPTY_PAGE, slug };
}
