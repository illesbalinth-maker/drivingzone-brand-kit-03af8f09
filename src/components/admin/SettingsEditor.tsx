import { AdminField } from "./AdminField";
import { useDraft } from "./DraftContext";
import { SETTINGS_META } from "@/content/settings-meta";

/** Edits the free-text settings that belong to the given groups. */
export function SettingsEditor({ label, groups }: { label: string; groups: string[] }) {
  const { draft, update } = useDraft();
  const metas = SETTINGS_META.filter((m) => groups.includes(m.group));
  if (metas.length === 0) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 text-lg font-semibold text-ink">{label}</h2>
      <div className="space-y-4">
        {metas.map((m) => (
          <AdminField
            key={m.key}
            label={m.label}
            type={m.type}
            value={draft.settings[m.key] ?? ""}
            onChange={(value) =>
              update((current) => ({
                ...current,
                settings: { ...current.settings, [m.key]: String(value) },
              }))
            }
          />
        ))}
      </div>
    </section>
  );
}
