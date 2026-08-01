import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { siteContentQuery, useSiteBundle } from "@/lib/cms";
import { saveSiteContent } from "@/lib/cms.functions";
import type { Locale, LocalizedContent, SiteContent } from "@/lib/content-types";

interface DraftValue {
  /** Content of the language currently being edited. */
  draft: SiteContent;
  /** Every language version (what gets saved). */
  bundle: LocalizedContent;
  locale: Locale;
  setLocale: (l: Locale) => void;
  update: (patch: (current: SiteContent) => SiteContent) => void;
  dirty: boolean;
  saving: boolean;
  message: string;
  save: () => Promise<void>;
  discard: () => void;
  previewKey: number;
}

const Ctx = createContext<DraftValue | null>(null);

export function useDraft(): DraftValue {
  const value = useContext(Ctx);
  if (!value) throw new Error("useDraft must be used inside DraftProvider");
  return value;
}

export function DraftProvider({ children }: { children: ReactNode }) {
  const saved = useSiteBundle();
  const queryClient = useQueryClient();
  const persist = useServerFn(saveSiteContent);

  const [bundle, setBundle] = useState<LocalizedContent>(saved);
  const [locale, setLocaleState] = useState<Locale>("hu");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [previewKey, setPreviewKey] = useState(0);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    setMessage("");
  }, []);

  const update = useCallback(
    (patch: (current: SiteContent) => SiteContent) => {
      setBundle((current) => ({ ...current, [locale]: patch(current[locale]) }));
      setDirty(true);
      setMessage("");
    },
    [locale],
  );

  const discard = useCallback(() => {
    setBundle(saved);
    setDirty(false);
    setMessage("A módosítások elvetve.");
  }, [saved]);

  const save = useCallback(async () => {
    setSaving(true);
    setMessage("");
    try {
      await persist({ data: { doc: bundle } });
      await queryClient.invalidateQueries({ queryKey: siteContentQuery.queryKey });
      setDirty(false);
      setPreviewKey((k) => k + 1);
      setMessage("Mentve. A weboldal frissült.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "A mentés nem sikerült.");
    } finally {
      setSaving(false);
    }
  }, [bundle, persist, queryClient]);

  const draft = bundle[locale] ?? bundle.hu;

  const value = useMemo(
    () => ({
      draft,
      bundle,
      locale,
      setLocale,
      update,
      dirty,
      saving,
      message,
      save,
      discard,
      previewKey,
    }),
    [draft, bundle, locale, setLocale, update, dirty, saving, message, save, discard, previewKey],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
