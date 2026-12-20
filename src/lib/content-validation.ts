import { z } from "zod";
import type { SiteContent } from "./content-types";

const text = z.string().max(20000);
const row = { id: z.string().min(1), sort_order: z.number().int(), is_active: z.boolean() };
const image = { image_url: text };
const cta = { cta_text: text, cta_link: text };
export const siteSchema = z.object({
  settings: z.record(z.string(), text),
  pages: z.array(z.object({ id: text, slug: text, name: text, eyebrow: text.nullable(), title: text.nullable(), intro: text.nullable(), meta_title: text.nullable(), meta_description: text.nullable(), sort_order: z.number().int() })),
  heroSlides: z.array(z.object({ ...row, ...image, alt: text, focal_position: text })),
  services: z.array(z.object({ ...row, ...cta, category: text, title: text, description: text, price: text, badge: text, show_on_home: z.boolean() })),
  instructors: z.array(z.object({ ...row, ...image, name: text, role: text, bio: text, show_on_home: z.boolean() })),
  cars: z.array(z.object({ ...row, ...image, model: text, description: text })),
  reviews: z.array(z.object({ ...row, name: text, age: text, text, rating: z.number().int().min(1).max(5), show_on_home: z.boolean() })),
  faqs: z.array(z.object({ ...row, category: text, question: text, answer: text })),
  examTips: z.array(z.object({ ...row, category: text, title: text, description: text })),
  news: z.array(z.object({ ...row, ...image, title: text, excerpt: text, body: text, link_url: text, link_text: text, published_at: text })),
  gallery: z.array(z.object({ ...row, ...image, alt: text })),
  socialLinks: z.array(z.object({ ...row, label: text, url: text, icon: text })),
  navLinks: z.array(z.object({ ...row, label: text, href: text, location: text })),
});
export const bundleSchema = z.object({ hu: siteSchema, ro: siteSchema });

/** Editors retain hidden rows; public consumers see only published rows. */
export function visibleContent(content: SiteContent): SiteContent {
  return { ...content, ...Object.fromEntries(Object.entries(content).filter(([,v]) => Array.isArray(v)).map(([k,v]) => [k, (v as {is_active?: boolean}[]).filter(r => r.is_active !== false)])) };
}
