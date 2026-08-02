import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { localizedPath } from "@/lib/locale-path";
import { useRouterState } from "@tanstack/react-router";

export function BackToHome() {
  const { locale } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const stripped = pathname === "/ro" ? "/" : pathname;
  const isHome = stripped === "/";

  if (isHome) return null;

  return (
    <Link
      to={localizedPath("/", locale) as never}
      className="fixed bottom-5 left-5 z-50 grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand"
      aria-label="Vissza a kezdőlapra"
    >
      <ArrowLeft className="size-5" />
    </Link>
  );
}
