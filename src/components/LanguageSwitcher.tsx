import { useI18n } from "@/i18n/context";
import { LOCALES, type Locale } from "@/lib/content-types";

const SHORT: Record<Locale, string> = { hu: "HU", ro: "RO" };
const FULL: Record<Locale, string> = { hu: "Magyar", ro: "Română" };

/** HU / RO language switcher shown in the site header. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useI18n();

  return (
    <div
      role="group"
      aria-label="Nyelv / Limbă"
      className={`inline-flex items-center rounded-full border border-border p-0.5 ${className}`}
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          title={FULL[l]}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
            locale === l ? "bg-brand text-white" : "text-ink hover:text-brand"
          }`}
        >
          {SHORT[l]}
        </button>
      ))}
    </div>
  );
}
