import { createFileRoute, Link } from "@tanstack/react-router";

import { ADMIN_PAGES } from "@/lib/admin-pages";

export const Route = createFileRoute("/admin/")({
  component: AdminHome,
});

function AdminHome() {
  return (
    <main className="min-w-0 flex-1 space-y-6 p-4 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Weboldal szerkesztése</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Válaszd ki azt az oldalt, amelyet módosítani szeretnél. Minden szöveg, kép, gomb és
          hivatkozás közvetlenül itt szerkeszthető, majd a „Módosítások mentése” gombbal azonnal
          élesíthető.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {ADMIN_PAGES.map((p) => (
          <Link
            key={p.key}
            to="/admin/$page"
            params={{ page: p.key }}
            className="rounded-2xl border border-border bg-card p-5 hover:border-brand"
          >
            <div className="font-semibold text-ink">{p.label}</div>
            <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
          </Link>
        ))}
        <Link
          to="/admin/velemenyek-beerkezett"
          className="rounded-2xl border border-border bg-card p-5 hover:border-brand"
        >
          <div className="font-semibold text-ink">Beérkezett vélemények</div>
          <p className="mt-1 text-sm text-muted-foreground">
            A látogatók által beküldött értékelések jóváhagyása vagy elutasítása.
          </p>
        </Link>

      </div>
    </main>
  );
}
