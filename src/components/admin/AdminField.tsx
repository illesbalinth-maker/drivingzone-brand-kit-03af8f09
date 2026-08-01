import { useEffect, useState } from "react";

import { listMedia, uploadMedia } from "@/lib/media";
import type { FieldType } from "@/lib/admin-pages";

interface Props {
  label: string;
  type: FieldType;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}

/** One editable field in the visual admin panel. */
export function AdminField({ label, type, value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [browsing, setBrowsing] = useState(false);
  const [library, setLibrary] = useState<string[]>([]);

  useEffect(() => {
    if (!browsing || library.length > 0) return;
    listMedia()
      .then(setLibrary)
      .catch((err) => setError(err instanceof Error ? err.message : "A képek betöltése nem sikerült."));
  }, [browsing, library.length]);

  if (type === "boolean") {
    return (
      <label className="flex items-center gap-3 py-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 accent-brand"
        />
        {label}
      </label>
    );
  }

  return (
    <div className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>

      {type === "textarea" ? (
        <textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
        />
      ) : type === "number" ? (
        <input
          type="number"
          value={Number(value ?? 0)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
        />
      ) : (
        <input
          type="text"
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-ink outline-none focus:border-brand"
        />
      )}

      {type === "image" && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            {String(value ?? "") !== "" && (
              <img
                src={String(value)}
                alt=""
                className="h-16 w-24 rounded-lg border border-border object-cover"
              />
            )}
            <label className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-sm text-ink hover:border-brand">
              {uploading ? "Feltöltés…" : "Kép feltöltése"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  setError("");
                  try {
                    const url = await uploadMedia(file);
                    onChange(url);
                    setLibrary((l) => [url, ...l]);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "A feltöltés nem sikerült.");
                  } finally {
                    setUploading(false);
                    e.target.value = "";
                  }
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setBrowsing((b) => !b)}
              className="rounded-xl border border-border px-3 py-1.5 text-sm text-ink hover:border-brand"
            >
              {browsing ? "Képtár bezárása" : "Választás a képtárból"}
            </button>
            {String(value ?? "") !== "" && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-sm text-destructive"
              >
                Kép eltávolítása
              </button>
            )}
          </div>

          {browsing && (
            <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-border p-2">
              {library.length === 0 && (
                <span className="col-span-4 p-2 text-xs text-muted-foreground">
                  Még nincs feltöltött kép.
                </span>
              )}
              {library.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => {
                    onChange(url);
                    setBrowsing(false);
                  }}
                  className={`overflow-hidden rounded-lg border ${
                    url === value ? "border-brand" : "border-border"
                  }`}
                >
                  <img src={url} alt="" className="h-16 w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {error && <span className="text-xs text-destructive">{error}</span>}
        </div>
      )}
    </div>
  );
}
