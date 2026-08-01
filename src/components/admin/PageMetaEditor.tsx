import { AdminField } from "./AdminField";
import { useDraft } from "./DraftContext";
import type { PageMeta } from "@/lib/content-types";

const FIELDS: { key: keyof PageMeta; label: string; type: "text" | "textarea" }[] = [
  { key: "eyebrow", label: "Kis felirat a cím felett", type: "text" },
  { key: "title", label: "Oldal címe", type: "text" },
  { key: "intro", label: "Bevezető szöveg", type: "textarea" },
  { key: "meta_title", label: "Böngészőfül címe (SEO)", type: "text" },
  { key: "meta_description", label: "Keresőben megjelenő leírás (SEO)", type: "textarea" },
];

/** Edits the heading and SEO texts of a single page. */
export function PageMetaEditor({ slug, label }: { slug: string; label: string }) {
  const { draft, update } = useDraft();
  const index = draft.pages.findIndex((p) => p.slug === slug);
  const page = draft.pages[index];
  if (!page) return null;

  const set = (key: keyof PageMeta, value: string) =>
    update((current) => {
      const pages = current.pages.slice();
      pages[index] = { ...pages[index]!, [key]: value };
      return { ...current, pages };
    });

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 text-lg font-semibold text-ink">{label}</h2>
      <div className="space-y-4">
        {FIELDS.map((f) => (
          <AdminField
            key={String(f.key)}
            label={f.label}
            type={f.type}
            value={(page[f.key] as string | null) ?? ""}
            onChange={(value) => set(f.key, String(value))}
          />
        ))}
      </div>
    </section>
  );
}
