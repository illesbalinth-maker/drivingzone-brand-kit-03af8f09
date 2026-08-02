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

type NavLabelKey = keyof typeof import("@/i18n/translations").translations.hu.nav;

interface MenuItem {
  href: string;
  labelKey: NavLabelKey;
  icon?: React.ComponentType<{ className?: string }>;
  image?: string;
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

function MenuVisual({ item }: { item: MenuItem }) {
  const base =
    "grid h-16 w-16 sm:h-20 sm:w-20 place-items-center rounded-2xl sm:rounded-3xl bg-brand-soft text-brand transition-transform duration-200 group-hover:scale-105 group-active:scale-95 overflow-hidden";

  if (item.image) {
    return (
      <span className={base}>
        <img
          src={item.image}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </span>
    );
  }

  const Icon = item.icon ?? HelpCircle;
  return (
    <span className={base}>
      <Icon className="size-8 sm:size-10" />
    </span>
  );
}

export function IconMenu() {
  const { t } = useI18n();

  return (
    <section className="w-full border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <nav
          role="navigation"
          aria-label="Oldalak"
          className="grid grid-cols-5 gap-2 py-5 sm:gap-4 sm:py-6"
        >
          {ITEMS.map((item) => (
            <CmsLink
              key={item.href}
              href={item.href}
              className="group flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <MenuVisual item={item} />
              <span className="max-w-[6.5rem] text-[11px] sm:text-xs font-semibold leading-tight text-ink">
                {t.nav[item.labelKey]}
              </span>
            </CmsLink>
          ))}
        </nav>
      </div>
    </section>
  );
}
