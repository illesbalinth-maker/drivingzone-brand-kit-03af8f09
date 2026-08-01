import { useEffect, useRef, useState } from "react";

import { useDraft } from "./DraftContext";
import { previewUrl } from "@/lib/preview";

const DEVICES = {
  desktop: { label: "Számítógép", width: "100%" },
  tablet: { label: "Tablet", width: "820px" },
  mobile: { label: "Telefon", width: "390px" },
} as const;

type Device = keyof typeof DEVICES;

/** Live preview of the website that reflects unsaved changes immediately. */
export function PreviewPane({ path }: { path: string }) {
  const { bundle, locale, previewKey } = useDraft();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [device, setDevice] = useState<Device>("desktop");

  // Push the current draft into the frame whenever it changes (and on load).
  useEffect(() => {
    const send = () => {
      frame.current?.contentWindow?.postMessage(
        { type: "dz-draft", doc: bundle, locale },
        window.location.origin,
      );
    };
    send();
    const onReady = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type === "dz-preview-ready") send();
    };
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, [bundle, locale]);

  return (
    <aside className="hidden w-[520px] shrink-0 border-l border-border bg-muted/30 xl:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
          <span className="text-sm font-medium text-ink">Élő előnézet</span>
          <div className="flex items-center gap-1">
            {(Object.keys(DEVICES) as Device[]).map((d) => (
              <button
                key={d}
                onClick={() => setDevice(d)}
                className={`rounded-lg px-2 py-1 text-xs ${
                  device === d ? "bg-brand text-white" : "border border-border text-ink"
                }`}
              >
                {DEVICES[d].label}
              </button>
            ))}
            <a
              href={path}
              target="_blank"
              rel="noreferrer"
              className="ml-2 text-xs text-brand hover:underline"
            >
              Megnyitás ↗
            </a>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-muted/40 p-3">
          <iframe
            ref={frame}
            key={`${previewKey}-${locale}`}
            src={previewUrl(path, locale)}
            title="Előnézet"
            onLoad={() =>
              frame.current?.contentWindow?.postMessage(
                { type: "dz-draft", doc: bundle, locale },
                window.location.origin,
              )
            }
            style={{ width: DEVICES[device].width }}
            className="mx-auto h-full min-h-[600px] rounded-xl border border-border bg-white shadow-sm"
          />
        </div>
      </div>
    </aside>
  );
}
