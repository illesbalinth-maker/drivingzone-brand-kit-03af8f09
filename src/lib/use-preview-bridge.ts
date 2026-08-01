import { useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";

import { siteContentQuery } from "@/lib/cms";
import { PREVIEW_LANG_PARAM, PREVIEW_PARAM, isDraftMessage } from "@/lib/preview";
import type { Locale } from "@/lib/content-types";

/**
 * Inside the admin preview iframe: apply the editor's unsaved draft to the
 * rendered website in real time, so the client sees changes as they type —
 * in the language currently being edited.
 */
export function usePreviewBridge(queryClient: QueryClient, setLocale: (l: Locale) => void) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get(PREVIEW_PARAM) !== "1") return;

    const initial = params.get(PREVIEW_LANG_PARAM);
    if (initial === "hu" || initial === "ro") setLocale(initial);

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!isDraftMessage(event.data)) return;
      queryClient.setQueryData(siteContentQuery.queryKey, event.data.doc);
      if (event.data.locale) setLocale(event.data.locale);
    };

    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: "dz-preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, [queryClient, setLocale]);
}
