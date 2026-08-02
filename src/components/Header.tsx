import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { useI18n } from "@/i18n/context";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { localizedPath } from "@/lib/locale-path";

export function Header() {
  const { t, locale } = useI18n();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-background/85 backdrop-blur-md border-b border-border"
          : "bg-background/60 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 md:py-4">
          <Link to={localizedPath("/", locale) as never} className="flex items-center min-w-0 gap-2 sm:gap-3">
            <Logo className="h-10 sm:h-12 w-auto shrink-0" />
            <span className="hidden sm:block text-sm sm:text-base font-semibold text-ink/80 truncate">
              Illés Autós Iskola
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              to={localizedPath("/jelentkezes", locale) as never}
              className="btn-brand text-xs sm:text-sm"
            >
              {t.nav.apply}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
