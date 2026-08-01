/**
 * Shape of the whole editable website document.
 * The site renders from this object; the admin panel edits it.
 */

export interface PageMeta {
  id: string;
  slug: string;
  name: string;
  eyebrow: string | null;
  title: string | null;
  intro: string | null;
  meta_title: string | null;
  meta_description: string | null;
  sort_order: number;
}

export interface HeroSlide {
  id: string;
  image_url: string;
  alt: string;
  focal_position: string;
  sort_order: number;
  is_active: boolean;
}

export interface ServiceItem {
  id: string;
  category: string;
  title: string;
  description: string;
  price: string;
  badge: string;
  cta_text: string;
  cta_link: string;
  show_on_home: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface Instructor {
  id: string;
  name: string;
  role: string;
  bio: string;
  image_url: string;
  show_on_home: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface Car {
  id: string;
  model: string;
  description: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface Review {
  id: string;
  name: string;
  age: string;
  text: string;
  rating: number;
  show_on_home: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface Faq {
  id: string;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

export interface ExamTip {
  id: string;
  category: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  body: string;
  image_url: string;
  link_url: string;
  link_text: string;
  published_at: string;
  sort_order: number;
  is_active: boolean;
}

export interface GalleryImage {
  id: string;
  image_url: string;
  alt: string;
  sort_order: number;
  is_active: boolean;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface NavLink {
  id: string;
  label: string;
  href: string;
  location: string;
  sort_order: number;
  is_active: boolean;
}

export interface SiteContent {
  settings: Record<string, string>;
  pages: PageMeta[];
  heroSlides: HeroSlide[];
  services: ServiceItem[];
  instructors: Instructor[];
  cars: Car[];
  reviews: Review[];
  faqs: Faq[];
  examTips: ExamTip[];
  news: NewsItem[];
  gallery: GalleryImage[];
  socialLinks: SocialLink[];
  navLinks: NavLink[];
}

/** Keys of SiteContent that hold editable lists. */
export type ListKey = Exclude<keyof SiteContent, "settings">;

/** Languages the website is published in. */
export const LOCALES = ["hu", "ro"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = { hu: "Magyar", ro: "Română" };

/** One editable website document per language. */
export type LocalizedContent = Record<Locale, SiteContent>;
