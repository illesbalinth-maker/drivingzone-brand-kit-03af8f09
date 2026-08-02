import {
  Users,
  Car,
  GraduationCap,
  Trophy,
  Star,
  BookOpen,
  FileQuestion,
  HelpCircle,
  Phone,
} from "lucide-react";
import { CmsLink } from "./CmsLink";
import { useI18n } from "@/i18n/context";

interface MenuItem {
  href: string;
  labelKey: keyof typeof import("@/i18n/translations").translations.hu.nav;
  icon: React.ComponentType<{ className?: string }>;
}

const ITEMS: MenuItem[] = [
  { href: "/rolunk", labelKey: "about", icon: Users },
  { href: "/szolgaltatasok", labelKey: "services", icon: Car },
  { href: "/oktatok", labelKey: "instructors", icon: GraduationCap },
  { href: "/#autok", labelKey: "cars", icon: Car },
  { href: "/sikereink", labelKey: "wall", icon: Trophy },
  { href: "/velemenyek", labelKey: "reviews", icon: Star },
  { href: "/vizsgatippek", labelKey: "tips", icon: BookOpen },
  { href: "/testepermis", labelKey: "testepermis", icon: FileQuestion },
  { href: "/gyik", labelKey: "faq", icon: HelpCircle },
  { href: "/kapcsolat", labelKey: "contact", icon: Phone },
];

export function IconMenu() {
  const { t } = useI18n();

  return (
    <section className="w-full border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <nav
          role="navigation"
          aria-label="Oldalak"
          className="flex items-center justify-between gap-2 overflow-x-auto py-4 sm:justify-start sm:gap-4 md:gap-6"
        >
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <CmsLink
                key={item.href}
                href={item.href}
                className="group flex min-w-[4.5rem] flex-col items-center gap-2 rounded-2xl p-3 text-center transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                  <Icon className="size-6" />
                </span>
                <span className="max-w-[5.5rem] text-[11px] font-semibold leading-tight text-ink">
                  {t.nav[item.labelKey]}
                </span>
              </CmsLink>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
