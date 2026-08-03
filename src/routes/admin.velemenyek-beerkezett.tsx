import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";

import {
  deleteReviewSubmission,
  listReviewSubmissions,
  setReviewStatus,
} from "@/lib/reviews.functions";
import type { ReviewStatus, ReviewSubmission } from "@/lib/reviews.server";

export const Route = createFileRoute("/admin/velemenyek-beerkezett")({
  component: IncomingReviews,
});

const FILTERS: { key: ReviewStatus | "all"; label: string }[] = [
  { key: "pending", label: "Jóváhagyásra vár" },
  { key: "approved", label: "Jóváhagyott" },
  { key: "rejected", label: "Elutasított" },
  { key: "all", label: "Összes" },
];

const STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: "Új",
  approved: "Jóváhagyott",
  rejected: "Elutasított",
};

function IncomingReviews() {
  const load = useServerFn(listReviewSubmissions);
  const update = useServerFn(setReviewStatus);
  const remove = useServerFn(deleteReviewSubmission);

  const [items, setItems] = useState<ReviewSubmission[]>([]);
  const [filter, setFilter] = useState<ReviewStatus | "all">("pending");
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

  async function patch(id: string, data: { status?: ReviewStatus; show_on_home?: boolean }) {
    try {
      await update({ data: { id, ...data } });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "A mentés nem sikerült.");
    }
  }

  async function destroy(id: string) {
    if (!window.confirm("Biztosan törlöd ezt a véleményt?")) return;
    try {
      await remove({ data: { id } });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "A törlés nem sikerült.");
    }
  }

  const visible = filter === "all" ? items : items.filter((i) => i.status === filter);
  const pendingCount = items.filter((i) => i.status === "pending").length;

  return (
    <main className="min-w-0 flex-1 space-y-6 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Beérkezett vélemények</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          A látogatók által beküldött értékelések. Csak a jóváhagyott vélemények jelennek meg a
          weboldalon. Jelenleg {pendingCount} vélemény vár jóváhagyásra.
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
        <p className="text-sm text-muted-foreground">Nincs megjeleníthető vélemény.</p>
      ) : null}

      <div className="space-y-4">
        {visible.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-ink">{item.name}</span>
              <span className="flex gap-0.5 text-brand">
                {Array.from({ length: item.rating || 5 }).map((_, k) => (
                  <Star key={k} className="size-4 fill-current" />
                ))}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-ink">
                {STATUS_LABEL[item.status] ?? item.status}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(item.created_at).toLocaleString("hu-HU")} · {item.locale.toUpperCase()}
              </span>
            </div>
            {item.age ? (
              <div className="mt-1 text-xs text-muted-foreground">{item.age}</div>
            ) : null}
            <p className="mt-3 whitespace-pre-line text-sm text-ink">{item.text}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {item.status !== "approved" ? (
                <button
                  onClick={() => void patch(item.id, { status: "approved" })}
                  className="rounded-xl bg-brand px-3 py-1.5 text-sm font-semibold text-white"
                >
                  Jóváhagyás
                </button>
              ) : null}
              {item.status !== "rejected" ? (
                <button
                  onClick={() => void patch(item.id, { status: "rejected", show_on_home: false })}
                  className="rounded-xl border border-border px-3 py-1.5 text-sm text-ink hover:bg-muted"
                >
                  Elutasítás
                </button>
              ) : null}
              <button
                onClick={() => void destroy(item.id)}
                className="rounded-xl border border-border px-3 py-1.5 text-sm text-destructive hover:bg-muted"
              >
                Törlés
              </button>
              <label className="ml-auto flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={item.show_on_home}
                  onChange={(e) => void patch(item.id, { show_on_home: e.target.checked })}
                  className="size-4 accent-[var(--color-brand)]"
                />
                Megjelenjen a főoldalon
              </label>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
