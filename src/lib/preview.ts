import type { SiteContent } from "./content-types";

/** Query flag that turns a normal page into a live admin preview frame. */
export const PREVIEW_PARAM = "dzpreview";

/** Message sent from the admin editor into the preview iframe. */
export interface DraftMessage {
  type: "dz-draft";
  doc: SiteContent;
}

export function isDraftMessage(value: unknown): value is DraftMessage {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { type?: unknown }).type === "dz-draft" &&
    typeof (value as { doc?: unknown }).doc === "object"
  );
}

/** Adds the preview flag to a site path. */
export function previewUrl(path: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}${PREVIEW_PARAM}=1`;
}
