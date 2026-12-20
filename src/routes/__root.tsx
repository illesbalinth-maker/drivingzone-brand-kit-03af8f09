import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToHome } from "@/components/BackToHome";
import { I18nProvider, useI18n } from "@/i18n/context";
import { siteContentQuery } from "@/lib/cms";
import { usePreviewBridge } from "@/lib/use-preview-bridge";
import { getSupabase, isBackendConfigured } from "@/lib/supabase/client";
import { localeFromPath } from "@/lib/locale-path";



function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-semibold text-ink">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-ink">Az oldal nem található</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A keresett oldal nem létezik vagy áthelyezésre került.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-brand">Vissza a kezdőlapra</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          Az oldal betöltése sikertelen
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Kérjük, próbáld újra vagy térj vissza a kezdőlapra.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="btn-brand"
          >
            Újra
          </button>
          <a href="/" className="btn-ghost">Kezdőlap</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(siteContentQuery);
  },

  head: () => ({

    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Driving Zone – Autósiskola Kézdivásárhelyen" },
      { name: "description", content: "Driving Zone Autósiskola: professzionális elméleti és gyakorlati képzés, tapasztalt oktatók, modern autópark." },
      { property: "og:title", content: "Driving Zone – Autósiskola" },
      { property: "og:description", content: "Professzionális jogosítványszerzés Kézdivásárhelyen. Modern autók, türelmes oktatók." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <html lang={localeFromPath(pathname)} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <SiteFrame queryClient={queryClient} />
      </I18nProvider>
    </QueryClientProvider>
  );
}

/** Inside the I18n provider, so the preview frame can switch language too. */
function SiteFrame({ queryClient }: { queryClient: QueryClient }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const bare = pathname.startsWith("/admin") || pathname.startsWith("/auth");
  const { setLocale } = useI18n();
  const router = useRouter();
  useEffect(() => {
    if (!isBackendConfigured) return;
    const { data } = getSupabase().auth.onAuthStateChange(event => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);
  usePreviewBridge(queryClient, setLocale);

  if (bare) return <Outlet />;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <BackToHome />
    </div>
  );
}
