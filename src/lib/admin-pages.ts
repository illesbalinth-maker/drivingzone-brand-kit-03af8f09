import type { ListKey } from "@/lib/content-types";

export type FieldType = "text" | "textarea" | "image" | "link" | "number" | "boolean";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
}

export type Block =
  | { kind: "page"; slug: string; label: string }
  | { kind: "settings"; label: string; groups: string[] }
  | { kind: "list"; label: string; list: ListKey; itemLabel: string; titleField: string; fields: Field[] };

export interface AdminPage {
  key: string;
  label: string;
  preview: string;
  description: string;
  blocks: Block[];
}

const heroFields: Field[] = [
  { key: "image_url", label: "Kép", type: "image" },
  { key: "alt", label: "Kép leírása (SEO)", type: "text" },
  { key: "focal_position", label: "Képkivágás (pl. 50% 40%)", type: "text" },
];

export const ADMIN_PAGES: AdminPage[] = [
  {
    key: "fooldal",
    label: "Főoldal",
    preview: "/",
    description: "Nyitókép, bevezető szövegek, kiemelt blokkok és autópark.",
    blocks: [
      { kind: "page", slug: "/", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Nyitókép szövegei és gombjai", groups: ["hero"] },
      { kind: "list", label: "Nyitóképek (diavetítés)", list: "heroSlides", itemLabel: "Kép", titleField: "alt", fields: heroFields },
      { kind: "settings", label: "Főoldali blokkok szövegei", groups: ["home"] },
      {
        kind: "list",
        label: "Autópark",
        list: "cars",
        itemLabel: "Autó",
        titleField: "model",
        fields: [
          { key: "model", label: "Megnevezés", type: "text" },
          { key: "description", label: "Leírás", type: "textarea" },
          { key: "image_url", label: "Fénykép", type: "image" },
        ],
      },
    ],
  },
  {
    key: "rolunk",
    label: "Rólunk",
    preview: "/rolunk",
    description: "Bemutatkozó szöveg, kiemelések és fénykép.",
    blocks: [
      { kind: "page", slug: "/rolunk", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Bemutatkozás", groups: ["about"] },
    ],
  },
  {
    key: "szolgaltatasok",
    label: "Szolgáltatások",
    preview: "/szolgaltatasok",
    description: "Tanfolyamok, áraik és jelentkezési gombjaik.",
    blocks: [
      { kind: "page", slug: "/szolgaltatasok", label: "Oldal adatai és keresőoptimalizálás" },
      {
        kind: "list",
        label: "Szolgáltatások",
        list: "services",
        itemLabel: "Szolgáltatás",
        titleField: "title",
        fields: [
          { key: "category", label: "Kategória felirat", type: "text" },
          { key: "title", label: "Cím", type: "text" },
          { key: "description", label: "Leírás", type: "textarea" },
          { key: "price", label: "Ár", type: "text" },
          { key: "badge", label: "Címke (pl. Népszerű)", type: "text" },
          { key: "cta_text", label: "Gomb szövege", type: "text" },
          { key: "cta_link", label: "Gomb linkje", type: "link" },
          { key: "show_on_home", label: "Megjelenjen a főoldalon", type: "boolean" },
        ],
      },
    ],
  },
  {
    key: "oktatok",
    label: "Oktatók",
    preview: "/oktatok",
    description: "Csapattagok fényképe, beosztása és bemutatása.",
    blocks: [
      { kind: "page", slug: "/oktatok", label: "Oldal adatai és keresőoptimalizálás" },
      {
        kind: "list",
        label: "Csapattagok",
        list: "instructors",
        itemLabel: "Oktató",
        titleField: "name",
        fields: [
          { key: "name", label: "Név", type: "text" },
          { key: "role", label: "Beosztás", type: "text" },
          { key: "bio", label: "Bemutatkozás", type: "textarea" },
          { key: "image_url", label: "Fénykép", type: "image" },
          { key: "show_on_home", label: "Megjelenjen a főoldalon", type: "boolean" },
        ],
      },
    ],
  },
  {
    key: "sikereink",
    label: "Sikereink",
    preview: "/sikereink",
    description: "Galéria képek kezelése.",
    blocks: [
      { kind: "page", slug: "/sikereink", label: "Oldal adatai és keresőoptimalizálás" },
      {
        kind: "list",
        label: "Galéria",
        list: "gallery",
        itemLabel: "Kép",
        titleField: "alt",
        fields: [
          { key: "image_url", label: "Kép", type: "image" },
          { key: "alt", label: "Kép leírása (SEO)", type: "text" },
        ],
      },
    ],
  },
  {
    key: "velemenyek",
    label: "Vélemények",
    preview: "/velemenyek",
    description: "Diákok visszajelzései.",
    blocks: [
      { kind: "page", slug: "/velemenyek", label: "Oldal adatai és keresőoptimalizálás" },
      {
        kind: "list",
        label: "Vélemények",
        list: "reviews",
        itemLabel: "Vélemény",
        titleField: "name",
        fields: [
          { key: "name", label: "Név", type: "text" },
          { key: "age", label: "Életkor / megjegyzés", type: "text" },
          { key: "text", label: "Vélemény szövege", type: "textarea" },
          { key: "rating", label: "Csillagok száma (1–5)", type: "number" },
          { key: "show_on_home", label: "Megjelenjen a főoldalon", type: "boolean" },
        ],
      },
    ],
  },
  {
    key: "vizsgatippek",
    label: "Vizsgatippek",
    preview: "/vizsgatippek",
    description: "Elméleti és gyakorlati tanácsok.",
    blocks: [
      { kind: "page", slug: "/vizsgatippek", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Blokkcímek", groups: ["tips"] },
      {
        kind: "list",
        label: "Tippek",
        list: "examTips",
        itemLabel: "Tipp",
        titleField: "title",
        fields: [
          { key: "category", label: "Csoport (theoretical / practical)", type: "text" },
          { key: "title", label: "Cím", type: "text" },
          { key: "description", label: "Leírás", type: "textarea" },
        ],
      },
    ],
  },
  {
    key: "hirek",
    label: "Hírek",
    preview: "/hirek",
    description: "Hírek és bejegyzések.",
    blocks: [
      { kind: "page", slug: "/hirek", label: "Oldal adatai és keresőoptimalizálás" },
      {
        kind: "list",
        label: "Hírek",
        list: "news",
        itemLabel: "Hír",
        titleField: "title",
        fields: [
          { key: "title", label: "Cím", type: "text" },
          { key: "excerpt", label: "Rövid összefoglaló", type: "textarea" },
          { key: "body", label: "Szöveg", type: "textarea" },
          { key: "image_url", label: "Kép", type: "image" },
          { key: "link_url", label: "Hivatkozás címe", type: "link" },
          { key: "link_text", label: "Hivatkozás felirata", type: "text" },
        ],
      },
    ],
  },
  {
    key: "testepermis",
    label: "Online tesztek",
    preview: "/testepermis",
    description: "TestePermis blokk szövegei és gombja.",
    blocks: [
      { kind: "page", slug: "/testepermis", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Tesztek blokk", groups: ["testepermis"] },
    ],
  },
  {
    key: "gyik",
    label: "GYIK",
    preview: "/gyik",
    description: "Gyakran ismételt kérdések.",
    blocks: [
      { kind: "page", slug: "/gyik", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Blokkcímek", groups: ["faq"] },
      {
        kind: "list",
        label: "Kérdések",
        list: "faqs",
        itemLabel: "Kérdés",
        titleField: "question",
        fields: [
          { key: "category", label: "Csoport (practical / theoretical)", type: "text" },
          { key: "question", label: "Kérdés", type: "text" },
          { key: "answer", label: "Válasz", type: "textarea" },
        ],
      },
    ],
  },
  {
    key: "kapcsolat",
    label: "Kapcsolat",
    preview: "/kapcsolat",
    description: "Elérhetőségek, nyitvatartás és térkép.",
    blocks: [
      { kind: "page", slug: "/kapcsolat", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Elérhetőségek", groups: ["contact"] },
    ],
  },
  {
    key: "jelentkezes",
    label: "Jelentkezés",
    preview: "/jelentkezes",
    description: "Jelentkezési űrlap szövegei.",
    blocks: [
      { kind: "page", slug: "/jelentkezes", label: "Oldal adatai és keresőoptimalizálás" },
      { kind: "settings", label: "Űrlap szövegei", groups: ["apply"] },
    ],
  },
  {
    key: "menu-lablec",
    label: "Menü és lábléc",
    preview: "/",
    description: "Navigációs linkek, közösségi oldalak és lábléc szövegek.",
    blocks: [
      { kind: "settings", label: "Lábléc szövegei", groups: ["footer", "Lábléc"] },
      {
        kind: "list",
        label: "Menüpontok",
        list: "navLinks",
        itemLabel: "Menüpont",
        titleField: "label",
        fields: [
          { key: "label", label: "Felirat", type: "text" },
          { key: "href", label: "Hivatkozás", type: "link" },
          { key: "location", label: "Hol jelenjen meg (header / footer / both)", type: "text" },
        ],
      },
      {
        kind: "list",
        label: "Közösségi oldalak",
        list: "socialLinks",
        itemLabel: "Link",
        titleField: "label",
        fields: [
          { key: "label", label: "Felirat", type: "text" },
          { key: "url", label: "Hivatkozás", type: "link" },
          { key: "icon", label: "Ikon (facebook / instagram / tiktok)", type: "text" },
        ],
      },
    ],
  },
];

export function adminPageByKey(key: string): AdminPage | undefined {
  return ADMIN_PAGES.find((p) => p.key === key);
}
