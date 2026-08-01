import { useDraft } from "./DraftContext";

/** Live preview of the published website next to the editor. */
export function PreviewPane({ path }: { path: string }) {
  const { previewKey } = useDraft();

  return (
    <aside className="hidden w-[460px] shrink-0 border-l border-border bg-muted/30 xl:block">
      <div className="sticky top-0 flex h-screen flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3">
          <span className="text-sm font-medium text-ink">Élő előnézet</span>
          <a
            href={path}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-brand hover:underline"
          >
            Megnyitás új lapon ↗
          </a>
        </div>
        <iframe
          key={previewKey}
          src={path}
          title="Előnézet"
          className="h-full w-full flex-1 bg-white"
        />
      </div>
    </aside>
  );
}
