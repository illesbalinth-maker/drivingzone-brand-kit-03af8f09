// Translation dictionary for the fixed interface labels (everything else is
// editable content and comes from the CMS document per language).
// The active language is controlled by src/i18n/context.tsx.

export type Locale = "hu" | "ro";

export const translations = {
  hu: {
    nav: {
      home: "Kezdőlap",
      about: "Rólunk",
      services: "Szolgáltatások",
      instructors: "Oktatók",
      cars: "Autók",
      wall: "Sikereink",
      faq: "GYIK",
      contact: "Kapcsolat",
      apply: "Jelentkezés",
      news: "Hírek",
      testepermis: "TestePermis",
      reviews: "Vélemények",
      tips: "Vizsgatippek",
    },
    common: {
      more: "Továbbiak",
      allInstructors: "Összes oktató",
      allCars: "Összes autó",
      allSuccess: "Összes siker",
      allReviews: "Összes vélemény",
      moreInfo: "További információ",
      submit: "Jelentkezés",
      feed: "Hírfolyam",
      testepermis: "TestePermis",
      placeholder: "Kép helye",
      editable: "Szerkeszthető",
    },
    footer: {
      quickLinks: "Gyors elérés",
      contact: "Kapcsolat",
      follow: "Kövess minket",
      rights: "Minden jog fenntartva.",
      tagline: "[Rövid szlogen a Driving Zone-ról]",
    },
  },
  ro: {
    nav: {
      home: "Acasă",
      about: "Despre noi",
      services: "Servicii",
      instructors: "Instructori",
      cars: "Mașini",
      wall: "Succesele noastre",
      faq: "Întrebări frecvente",
      contact: "Contact",
      apply: "Înscriere",
      news: "Noutăți",
      testepermis: "TestePermis",
      reviews: "Recenzii",
      tips: "Sfaturi examen",
    },
    common: {
      more: "Mai multe",
      allInstructors: "Toți instructorii",
      allCars: "Toate mașinile",
      allSuccess: "Toate succesele",
      allReviews: "Toate recenziile",
      moreInfo: "Mai multe informații",
      submit: "Înscriere",
      feed: "Flux de știri",
      testepermis: "TestePermis",
      placeholder: "Loc pentru imagine",
      editable: "Editabil",
    },
    footer: {
      quickLinks: "Acces rapid",
      contact: "Contact",
      follow: "Urmărește-ne",
      rights: "Toate drepturile rezervate.",
      tagline: "",
    },
  },
} as const;

export type Dict = typeof translations.hu;
