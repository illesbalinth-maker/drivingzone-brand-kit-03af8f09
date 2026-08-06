import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";

import {
  deleteContactSubmission,
  listContactSubmissions,
  setContactStatus,
} from "@/lib/contact.functions";
import type { ContactStatus, ContactSubmission } from "@/lib/contact.server";

export const Route = createFileRoute("/admin/jelentkezesek")({
  component: IncomingContacts,
});

const FILTERS: { key: ContactStatus | "all"; label: string }[] = [
  { key: "new", label: "Új" },
  { key: "read", label: "Elolvasott" },
  { key: "all", label: "Összes" },
];

const STATUS_LABEL: Record<ContactStatus, string> = {
  new: "Új",
  read: "Elolvasott",
};

function IncomingContacts() {
  const load = useServerFn(listContactSubmissions);
  const update = useServerFn(setContactStatus);
  const remove = useServerFn(deleteContactSubmission);

  const [items, setItems] = useState<ContactSubmission[]>([]);
  const [filter, setFilter] = useState<ContactStatus | "all">("new");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await load({}));
    } catch (e) {
      setError(e instanceof Error ? e.message : "A betöltés nem sikerült.");
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function patch(id: string, status: ContactStatus) {
    try {
      await update({ data: { id, status } });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "A mentés nem sikerült.");
    }
  }

  async function destroy(id: string) {
    if (!window.confirm("Biztosan törlöd ezt az üzenetet?")) return;
    try {
      await remove({ data: { id } });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "A törlés nem sikerült.");
    }
  }

  const visible = filter === "all" ? items : items.filter((i) => i.status === filter);
  const newCount = items.filter((i) => i.status === "new").length;

  return (
    <main className="min-w-0 flex-1 space-y-6 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Beérkezett jelentkezések</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A weboldal jelentkezési és kapcsolatfelvételi űrlapján érkezett üzenetek. Jelenleg{" "}
          {newCount} olvasatlan üzenet van.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-xl border px-3 py-1.5 text-sm ${
              filter === f.key
                ? "border-brand bg-brand font-semibold text-white"
                : "border-border text-ink hover:bg-muted"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {loading ? <p className="text-sm text-muted-foreground">Betöltés…</p> : null}
      {!loading && visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nincs megjeleníthető üzenet.</p>
      ) : null}

      <div className="space-y-4">
        {visible.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-ink">{item.name}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-ink">
                {STATUS_LABEL[item.status] ?? item.status}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(item.created_at).toLocaleString("hu-HU")} · {item.locale.toUpperCase()}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink">
              {item.email ? (
                <a href={`mailto:${item.email}`} className="flex items-center gap-1.5 hover:underline">
                  <Mail className="size-4 text-brand" /> {item.email}
                </a>
              ) : null}
              {item.phone ? (
                <a href={`tel:${item.phone}`} className="flex items-center gap-1.5 hover:underline">
                  <Phone className="size-4 text-brand" /> {item.phone}
                </a>
              ) : null}
            </div>

            {item.message ? (
              <p className="mt-3 whitespace-pre-line text-sm text-ink">{item.message}</p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {item.status !== "read" ? (
                <button
                  onClick={() => void patch(item.id, "read")}
                  className="rounded-xl bg-brand px-3 py-1.5 text-sm font-semibold text-white"
                >
                  Megjelölés olvasottként
                </button>
              ) : (
                <button
                  onClick={() => void patch(item.id, "new")}
                  className="rounded-xl border border-border px-3 py-1.5 text-sm text-ink hover:bg-muted"
                >
                  Vissza olvasatlanra
                </button>
              )}
              <button
                onClick={() => void destroy(item.id)}
                className="rounded-xl border border-border px-3 py-1.5 text-sm text-destructive hover:bg-muted"
              >
                Törlés
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
