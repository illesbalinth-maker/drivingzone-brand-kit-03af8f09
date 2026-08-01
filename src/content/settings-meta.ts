export type SettingType = "text" | "textarea" | "image";

export interface SettingMeta {
  key: string;
  label: string;
  type: SettingType;
  group: string;
}

/** Human labels for every editable free-text setting, used by the admin panel. */
export const SETTINGS_META: SettingMeta[] = [
  {
    "key": "hero_eyebrow",
    "label": "Hero – felső kis felirat",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_title",
    "label": "Hero – főcím",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_subtitle",
    "label": "Hero – bevezető szöveg",
    "type": "textarea",
    "group": "hero"
  },
  {
    "key": "hero_cta_primary_text",
    "label": "Hero – első gomb szövege",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_cta_primary_link",
    "label": "Hero – első gomb linkje",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_cta_secondary_text",
    "label": "Hero – második gomb szövege",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_cta_secondary_link",
    "label": "Hero – második gomb linkje",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat1_value",
    "label": "Hero – 1. statisztika értéke",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat1_label",
    "label": "Hero – 1. statisztika felirata",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat2_value",
    "label": "Hero – 2. statisztika értéke",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat2_label",
    "label": "Hero – 2. statisztika felirata",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat3_value",
    "label": "Hero – 3. statisztika értéke",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "hero_stat3_label",
    "label": "Hero – 3. statisztika felirata",
    "type": "text",
    "group": "hero"
  },
  {
    "key": "home_services_eyebrow",
    "label": "Főoldal – szolgáltatások kis felirat",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_services_title",
    "label": "Főoldal – szolgáltatások cím",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_services_intro",
    "label": "Főoldal – szolgáltatások bevezető",
    "type": "textarea",
    "group": "home"
  },
  {
    "key": "home_services_cta_text",
    "label": "Főoldal – szolgáltatások gomb",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_instructors_eyebrow",
    "label": "Főoldal – oktatók kis felirat",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_instructors_title",
    "label": "Főoldal – oktatók cím",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_instructors_intro",
    "label": "Főoldal – oktatók bevezető",
    "type": "textarea",
    "group": "home"
  },
  {
    "key": "home_instructors_cta_text",
    "label": "Főoldal – oktatók gomb",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_cars_eyebrow",
    "label": "Főoldal – autók kis felirat",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_cars_title",
    "label": "Főoldal – autók cím",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_cars_intro",
    "label": "Főoldal – autók bevezető",
    "type": "textarea",
    "group": "home"
  },
  {
    "key": "home_gallery_eyebrow",
    "label": "Főoldal – sikereink kis felirat",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_gallery_title",
    "label": "Főoldal – sikereink cím",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_gallery_intro",
    "label": "Főoldal – sikereink bevezető",
    "type": "textarea",
    "group": "home"
  },
  {
    "key": "home_gallery_cta_text",
    "label": "Főoldal – sikereink gomb",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_reviews_eyebrow",
    "label": "Főoldal – vélemények kis felirat",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_reviews_title",
    "label": "Főoldal – vélemények cím",
    "type": "text",
    "group": "home"
  },
  {
    "key": "home_reviews_intro",
    "label": "Főoldal – vélemények bevezető",
    "type": "textarea",
    "group": "home"
  },
  {
    "key": "home_reviews_cta_text",
    "label": "Főoldal – vélemények gomb",
    "type": "text",
    "group": "home"
  },
  {
    "key": "about_body",
    "label": "Rólunk – fő szöveg",
    "type": "textarea",
    "group": "about"
  },
  {
    "key": "about_note",
    "label": "Rólunk – kiemelt mondat",
    "type": "textarea",
    "group": "about"
  },
  {
    "key": "about_bullets",
    "label": "Rólunk – felsorolás (soronként egy)",
    "type": "textarea",
    "group": "about"
  },
  {
    "key": "about_image",
    "label": "Rólunk – kép",
    "type": "image",
    "group": "about"
  },
  {
    "key": "testepermis_title",
    "label": "TestePermis – kártya címe",
    "type": "text",
    "group": "testepermis"
  },
  {
    "key": "testepermis_text",
    "label": "TestePermis – kártya szövege",
    "type": "textarea",
    "group": "testepermis"
  },
  {
    "key": "testepermis_cta_text",
    "label": "TestePermis – gomb szövege",
    "type": "text",
    "group": "testepermis"
  },
  {
    "key": "testepermis_cta_link",
    "label": "TestePermis – gomb linkje",
    "type": "text",
    "group": "testepermis"
  },
  {
    "key": "testepermis_note",
    "label": "TestePermis – kiegészítő megjegyzés",
    "type": "text",
    "group": "testepermis"
  },
  {
    "key": "contact_address",
    "label": "Cím",
    "type": "textarea",
    "group": "contact"
  },
  {
    "key": "contact_phone",
    "label": "Telefonszám",
    "type": "text",
    "group": "contact"
  },
  {
    "key": "contact_email",
    "label": "E-mail cím",
    "type": "text",
    "group": "contact"
  },
  {
    "key": "contact_hours",
    "label": "Nyitvatartás (soronként egy)",
    "type": "textarea",
    "group": "contact"
  },
  {
    "key": "contact_map_embed",
    "label": "Google Térkép beágyazás linkje",
    "type": "text",
    "group": "contact"
  },
  {
    "key": "apply_form_button",
    "label": "Jelentkezés – gomb szövege",
    "type": "text",
    "group": "apply"
  },
  {
    "key": "apply_success_text",
    "label": "Jelentkezés – sikeres üzenet",
    "type": "textarea",
    "group": "apply"
  },
  {
    "key": "footer_tagline",
    "label": "Lábléc – rövid szöveg",
    "type": "textarea",
    "group": "footer"
  },
  {
    "key": "faq_practical_title",
    "label": "GYIK – gyakorlati blokk címe",
    "type": "text",
    "group": "faq"
  },
  {
    "key": "faq_theoretical_title",
    "label": "GYIK – elméleti blokk címe",
    "type": "text",
    "group": "faq"
  },
  {
    "key": "tips_theoretical_title",
    "label": "Vizsgatippek – elméleti blokk címe",
    "type": "text",
    "group": "tips"
  },
  {
    "key": "tips_practical_title",
    "label": "Vizsgatippek – gyakorlati blokk címe",
    "type": "text",
    "group": "tips"
  },
  {
    "key": "footer_legal",
    "label": "Lábléc alsó sor",
    "type": "text",
    "group": "Lábléc"
  }
];
