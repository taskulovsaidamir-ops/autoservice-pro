import { sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export interface HeroContent {
  badge: string;
  title: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  highlights: string[];
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface StatsContent {
  items: StatItem[];
}

export interface AboutFeature {
  title: string;
  description: string;
}

export interface AboutContent {
  eyebrow: string;
  title: string;
  description: string;
  features: AboutFeature[];
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ProcessContent {
  eyebrow: string;
  title: string;
  steps: ProcessStep[];
}

export interface TestimonialItem {
  author: string;
  car: string;
  rating: number;
  text: string;
}

export interface TestimonialsContent {
  eyebrow: string;
  title: string;
  items: TestimonialItem[];
}

export interface ContactsContent {
  brandName: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  telegram: string;
}

export type SiteSectionData =
  | HeroContent
  | StatsContent
  | AboutContent
  | ProcessContent
  | TestimonialsContent
  | ContactsContent
  | Record<string, unknown>;

export const siteContent = pgTable("site_content", {
  id: serial("id").primaryKey(),
  sectionKey: text("section_key").notNull().unique(),
  data: jsonb("data").$type<SiteSectionData>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  priceFrom: integer("price_from").notNull(),
  duration: text("duration").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const qaEntries = pgTable("qa_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  answer: text("answer").notNull(),
  keywords: text("keywords")
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  source: text("source").$type<"admin" | "ai">().notNull().default("admin"),
  isActive: boolean("is_active").default(true).notNull(),
  hitCount: integer("hit_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  visitorName: text("visitor_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => chatSessions.id, { onDelete: "cascade" }),
  role: text("role").$type<"user" | "assistant">().notNull(),
  content: text("content").notNull(),
  source: text("source").$type<"user" | "admin_db" | "ai">().notNull(),
  qaEntryId: integer("qa_entry_id").references(() => qaEntries.id, {
    onDelete: "set null",
  }),
  isEdited: boolean("is_edited").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const feedbackRequests = pgTable("feedback_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  carModel: text("car_model").default("").notNull(),
  serviceTitle: text("service_title").default("").notNull(),
  message: text("message").notNull(),
  source: text("source")
    .$type<"web" | "telegram_mini_app">()
    .default("web")
    .notNull(),
  telegramUserId: text("telegram_user_id"),
  telegramUsername: text("telegram_username"),
  status: text("status")
    .$type<"new" | "in_progress" | "done">()
    .default("new")
    .notNull(),
  telegramSent: boolean("telegram_sent").default(false).notNull(),
  telegramError: text("telegram_error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type SiteContentRow = typeof siteContent.$inferSelect;
export type ServiceRow = typeof services.$inferSelect;
export type QaEntryRow = typeof qaEntries.$inferSelect;
export type ChatSessionRow = typeof chatSessions.$inferSelect;
export type ChatMessageRow = typeof chatMessages.$inferSelect;
export type FeedbackRequestRow = typeof feedbackRequests.$inferSelect;
