import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { translations, type Dict } from "./translations";
import type { Locale } from "@/lib/content-types";

const STORAGE_KEY = "dz-locale";

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  // Always start Hungarian so SSR and hydration agree; restore the saved
  // choice right after mount.
  const [locale, setLocaleState] = useState<Locale>("hu");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ro" || saved === "hu") setLocaleState(saved);
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* storage unavailable — the choice simply is not remembered */
    }
  };

  // Fallback to Hungarian when Romanian keys are missing.
  const t = (translations[locale] as Partial<Dict> as Dict) ?? translations.hu;
  const merged = { ...translations.hu, ...t } as Dict;

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: merged }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
