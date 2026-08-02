import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { translations, type Dict } from "./translations";
import type { Locale } from "@/lib/content-types";
import { localeFromPath } from "@/lib/locale-path";

const STORAGE_KEY = "dz-locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const urlLocale = localeFromPath(pathname);

  // Used where the URL carries no language (admin panel, live preview frame).
  const [fallbackLocale, setFallbackLocale] = useState<Locale>("hu");

  const setLocale = useCallback((l: Locale) => setFallbackLocale(l), []);

  // The URL is the source of truth on the public site.
  const locale: Locale = urlLocale === "ro" ? "ro" : fallbackLocale;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* storage unavailable — the choice simply is not remembered */
    }
  }, [locale]);

  const value = useMemo(() => {
    const t = (translations[locale] as Partial<Dict> as Dict) ?? translations.hu;
    return { locale, setLocale, t: { ...translations.hu, ...t } as Dict };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
