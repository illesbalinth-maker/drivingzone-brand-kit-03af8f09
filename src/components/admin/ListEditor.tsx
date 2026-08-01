import { AdminField } from "./AdminField";
import { useDraft } from "./DraftContext";
import type { Field } from "@/lib/admin-pages";
import type { ListKey, SiteContent } from "@/lib/content-types";

type Row = Record<string, unknown>;

function newId(): string {
  return `id-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

interface Props {
  label: string;
  list: ListKey;
  itemLabel: string;
  titleField: string;
  fields: Field[];
}

/** Add / edit / reorder / hide the items of one content list. */
export function ListEditor({ label, list, itemLabel, titleField, fields }: Props) {
  const { draft, update } = useDraft();
  const items = (draft[list] as unknown as Row[]) ?? [];

  const write = (next: Row[]) =>
    update((current) => ({ ...current, [list]: next }) as SiteContent);

  const setAt = (index: number, patch: Row) => {
    const next = items.slice();
    next[index] = { ...next[index], ...patch };
    write(next);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = items.slice();
    const a = next[index]!;
    next[index] = next[target]!;
    next[target] = a;
    write(next.map((row, i) => ({ ...row, sort_order: i })));
  };

  const add = () => {
    const blank: Row = { id: newId(), is_active: true, sort_order: items.length };
    for (const f of fields) blank[f.key] = f.type === "boolean" ? false : f.type === "number" ? 0 : "";
    if (list === "heroSlides") blank["focal_position"] = "50% 50%";
    if (list === "news") blank["published_at"] = new Date().toISOString();
    write([...items, blank]);
  };

  const remove = (index: number) => {
    write(items.filter((_, i) => i !== index).map((row, i) => ({ ...row, sort_order: i })));
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">{label}</h2>
        <button onClick={add} className="rounded-xl bg-brand px-3 py-1.5 text-sm font-medium text-white">
          + {itemLabel} hozzáadása
        </button>
      </div>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">Még nincs elem. Adj hozzá egyet a gombbal.</p>
      )}

      <div className="space-y-4">
        {items.map((item, index) => (
          <details key={String(item["id"] ?? index)} className="rounded-xl border border-border bg-background p-4">
            <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-ink">
              <span className="truncate">
                {String(item[titleField] ?? "") || `${itemLabel} ${index + 1}`}
                {item["is_active"] === false && (
                  <span className="ml-2 text-xs text-muted-foreground">(rejtett)</span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <button
                  onClick={(e) => { e.preventDefault(); move(index, -1); }}
                  className="rounded-lg border border-border px-2 py-1 text-xs"
                  aria-label="Feljebb"
                >
                  ↑
                </button>
                <button
                  onClick={(e) => { e.preventDefault(); move(index, 1); }}
                  className="rounded-lg border border-border px-2 py-1 text-xs"
                  aria-label="Lejjebb"
                >
                  ↓
                </button>
              </span>
            </summary>

            <div className="mt-4 space-y-4">
              {fields.map((f) => (
                <AdminField
                  key={f.key}
                  label={f.label}
                  type={f.type}
                  value={(item[f.key] as string | number | boolean) ?? (f.type === "boolean" ? false : "")}
                  onChange={(value) => setAt(index, { [f.key]: value })}
                />
              ))}
              <AdminField
                label="Látható a weboldalon"
                type="boolean"
                value={item["is_active"] !== false}
                onChange={(value) => setAt(index, { is_active: Boolean(value) })}
              />
              <button
                onClick={() => remove(index)}
                className="rounded-xl border border-destructive px-3 py-1.5 text-sm text-destructive"
              >
                Elem törlése
              </button>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
