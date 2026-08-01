import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { siteContentQuery, useSiteContent } from "@/lib/cms";
import { saveSiteContent } from "@/lib/cms.functions";
import type { SiteContent } from "@/lib/content-types";

interface DraftValue {
  draft: SiteContent;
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
  const saved = useSiteContent();
  const queryClient = useQueryClient();
  const persist = useServerFn(saveSiteContent);

  const [draft, setDraft] = useState<SiteContent>(saved);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [previewKey, setPreviewKey] = useState(0);

  const update = useCallback((patch: (current: SiteContent) => SiteContent) => {
    setDraft((current) => patch(current));
    setDirty(true);
    setMessage("");
  }, []);

  const discard = useCallback(() => {
    setDraft(saved);
    setDirty(false);
    setMessage("A módosítások elvetve.");
  }, [saved]);

  const save = useCallback(async () => {
    setSaving(true);
    setMessage("");
    try {
      await persist({ data: { doc: draft } });
      await queryClient.invalidateQueries({ queryKey: siteContentQuery.queryKey });
      setDirty(false);
      setPreviewKey((k) => k + 1);
      setMessage("Mentve. A weboldal frissült.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "A mentés nem sikerült.");
    } finally {
      setSaving(false);
    }
  }, [draft, persist, queryClient]);

  const value = useMemo(
    () => ({ draft, update, dirty, saving, message, save, discard, previewKey }),
    [draft, update, dirty, saving, message, save, discard, previewKey],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
