import { createFileRoute, redirect, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Suspense, useState } from "react";

import { getSupabase, isBackendConfigured } from "@/lib/supabase/client";
import { ADMIN_PAGES } from "@/lib/admin-pages";
import { DraftProvider, useDraft } from "@/components/admin/DraftContext";
import { LOCALES, LOCALE_LABELS } from "@/lib/content-types";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    if (!isBackendConfigured) return;
    const { data, error } = await getSupabase().auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
  },
  component: AdminLayout,
});

function LanguageTabs() {
  const { locale, setLocale } = useDraft();
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Szerkesztett nyelv:</span>
      <div className="inline-flex rounded-xl border border-border p-0.5">
        {LOCALES.map((l) => (
          <button
            key={l}
            onClick={() => setLocale(l)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              locale === l ? "bg-brand text-white" : "text-ink hover:bg-muted"
            }`}
          >
            {LOCALE_LABELS[l]}
          </button>
        ))}
      </div>
    </div>
  );
}

function SaveBar() {
  const { dirty, saving, message, save, discard } = useDraft();
  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-border bg-card/95 px-4 py-3 backdrop-blur lg:px-8">
      <LanguageTabs />
      <button
        onClick={() => void save()}
        disabled={!dirty || saving}
        className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {saving ? "Mentés…" : "Módosítások mentése"}
      </button>
      <button
        onClick={discard}
        disabled={!dirty || saving}
        className="rounded-xl border border-border px-4 py-2 text-sm text-ink disabled:opacity-50"
      >
        Elvetés
      </button>
      <span className="text-sm text-muted-foreground">
        {message || (dirty ? "Nem mentett módosítások." : "Minden mentve.")}
      </span>
    </div>
  );
}

function AdminLayout() {
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isBackendConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md rounded-2xl border border-border bg-card p-6 text-center">
          <h1 className="text-lg font-semibold text-ink">A szerkesztő még nincs bekapcsolva</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Add meg a <code>VITE_SUPABASE_URL</code> és <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{" "}
            környezeti változókat, majd töltsd újra az oldalt. A weboldal addig is a beépített
            tartalommal működik.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Betöltés…</div>}>
      <DraftProvider>
        <div className="flex min-h-screen bg-background">
          <aside
            className={`${menuOpen ? "block" : "hidden"} fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto border-r border-border bg-card p-4 lg:sticky lg:top-0 lg:block lg:h-screen`}
          >
            <div className="mb-4 text-lg font-semibold text-ink">Driving Zone szerkesztő</div>
            <nav className="space-y-1">
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-3 py-2 text-sm ${
                  pathname === "/admin" ? "bg-brand font-semibold text-white" : "text-ink hover:bg-muted"
                }`}
              >
                Áttekintés
              </Link>
              {ADMIN_PAGES.map((p) => (
                <Link
                  key={p.key}
                  to="/admin/$page"
                  params={{ page: p.key }}
                  onClick={() => setMenuOpen(false)}
                  className={`block rounded-xl px-3 py-2 text-sm ${
                    pathname === `/admin/${p.key}`
                      ? "bg-brand font-semibold text-white"
                      : "text-ink hover:bg-muted"
                  }`}
                >
                  {p.label}
                </Link>
              ))}
              <Link
                to="/admin/velemenyek-beerkezett"
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-3 py-2 text-sm ${
                  pathname === "/admin/velemenyek-beerkezett"
                    ? "bg-brand font-semibold text-white"
                    : "text-ink hover:bg-muted"
                }`}
              >
                Beérkezett vélemények
              </Link>
              <Link
                to="/admin/jelentkezesek"
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-3 py-2 text-sm ${
                  pathname === "/admin/jelentkezesek"
                    ? "bg-brand font-semibold text-white"
                    : "text-ink hover:bg-muted"
                }`}
              >
                Beérkezett jelentkezések
              </Link>

            </nav>
            <div className="mt-6 space-y-2 border-t border-border pt-4">
              <a href="/" target="_blank" rel="noreferrer" className="block rounded-xl px-3 py-2 text-sm text-ink hover:bg-muted">
                Weboldal megnyitása ↗
              </a>
              <button
                onClick={async () => {
                  await queryClient.cancelQueries();
                  queryClient.clear();
                  await getSupabase().auth.signOut();
                  window.location.replace("/auth");
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-sm text-destructive hover:bg-muted"
              >
                Kijelentkezés
              </button>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3 lg:hidden">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="rounded-xl border border-border px-3 py-1.5 text-sm text-ink"
              >
                Menü
              </button>
              <span className="font-semibold text-ink">Driving Zone szerkesztő</span>
            </header>
            <SaveBar />
            <Outlet />
          </div>
        </div>
      </DraftProvider>
    </Suspense>
  );
}
