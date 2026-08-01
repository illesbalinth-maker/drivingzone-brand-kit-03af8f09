import type { Locale, LocalizedContent } from "./content-types";

/** Query flag that turns a normal page into a live admin preview frame. */
export const PREVIEW_PARAM = "dzpreview";
export const PREVIEW_LANG_PARAM = "dzlang";

/** Message sent from the admin editor into the preview iframe. */
export interface DraftMessage {
  type: "dz-draft";
  doc: LocalizedContent;
  locale: Locale;
}

export function isDraftMessage(value: unknown): value is DraftMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { type?: unknown }).type === "dz-draft" &&
    typeof (value as { doc?: unknown }).doc === "object"
  );
}

/** Adds the preview flag (and edited language) to a site path. */
export function previewUrl(path: string, locale: Locale = "hu"): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${PREVIEW_PARAM}=1&${PREVIEW_LANG_PARAM}=${locale}`;
}
