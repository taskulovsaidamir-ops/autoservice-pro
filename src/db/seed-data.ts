import {
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
} from "../lib/default-data";
import type { SiteSectionData } from "./schema";

export const DEFAULT_SITE_CONTENT: Record<string, SiteSectionData> = {
  hero: UZ_SITE_CONTENT.hero,
  stats: UZ_SITE_CONTENT.stats,
  about: UZ_SITE_CONTENT.about,
  process: UZ_SITE_CONTENT.process,
  testimonials: UZ_SITE_CONTENT.testimonials,
  contacts: UZ_SITE_CONTENT.contacts,
};

export const DEFAULT_SERVICES = UZ_SERVICES.map((item) => ({
  title: item.title,
  category: item.category,
  description: item.description,
  priceFrom: item.priceFrom,
  duration: item.duration,
  sortOrder: item.sortOrder,
}));

export const DEFAULT_QA_ENTRIES = UZ_QA_ENTRIES.map((item) => ({
  question: item.question,
  answer: item.answer,
  keywords: item.keywords,
}));
