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

export async function runSeed(options: { refresh?: boolean } = {}) {
  const db = getDb();
  const refresh = Boolean(options.refresh);

  for (const [sectionKey, data] of Object.entries(DEFAULT_SITE_CONTENT)) {
    if (refresh) {
      await db
        .insert(siteContent)
        .values({ sectionKey, data })
        .onConflictDoUpdate({
          target: siteContent.sectionKey,
          set: { data, updatedAt: new Date() },
        });
    } else {
      await db
        .insert(siteContent)
        .values({ sectionKey, data })
        .onConflictDoNothing({ target: siteContent.sectionKey });
    }
  }

  if (refresh) {
    await db.delete(services);
  }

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

  if (refresh) {
    await db.delete(qaEntries);
  }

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
    refreshed: refresh,
  };
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isDirectRun) {
  const refresh = process.argv.includes("--refresh");
  runSeed({ refresh })
    .then((counts) => {
      console.log("Seed completed:", counts);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
