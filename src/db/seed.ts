import { config as loadEnv } from "dotenv";
import { count } from "drizzle-orm";
import { getDb, qaEntries, services, siteContent } from "./index";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "./seed-data";

loadEnv({ path: ".env.local" });
loadEnv();

export function normalizeTextForSeed(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function runSeed() {
  const db = getDb();

  // 1. Seed site_content idempotently by sectionKey
  for (const [sectionKey, data] of Object.entries(DEFAULT_SITE_CONTENT)) {
    await db
      .insert(siteContent)
      .values({ sectionKey, data })
      .onConflictDoNothing({ target: siteContent.sectionKey });
  }

  // 2. Seed services only if empty
  const [{ value: existingServicesCount }] = await db
    .select({ value: count() })
    .from(services);

  if (existingServicesCount === 0) {
    await db.insert(services).values(
      DEFAULT_SERVICES.map((item) => ({
        ...item,
        isActive: true,
      }))
    );
  }

  // 3. Seed qa_entries only if empty
  const [{ value: existingQaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);

  if (existingQaCount === 0) {
    await db.insert(qaEntries).values(
      DEFAULT_QA_ENTRIES.map((item) => ({
        question: item.question,
        normalizedQuestion: normalizeTextForSeed(item.question),
        answer: item.answer,
        keywords: item.keywords,
        source: "admin" as const,
        isActive: true,
        hitCount: 0,
      }))
    );
  }

  const [{ value: finalSiteCount }] = await db
    .select({ value: count() })
    .from(siteContent);
  const [{ value: finalServicesCount }] = await db
    .select({ value: count() })
    .from(services);
  const [{ value: finalQaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);

  return {
    siteContent: finalSiteCount,
    services: finalServicesCount,
    qaEntries: finalQaCount,
  };
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isDirectRun) {
  runSeed()
    .then((counts) => {
      console.log("Seed completed:", counts);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
