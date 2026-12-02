import { asc, desc, eq } from "drizzle-orm";
import { getDb, qaEntries, services, siteContent } from "@/db";
import {
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
  type QaEntryItem,
  type ServiceItem,
  type SiteContentBundle,
} from "@/lib/default-data";

export async function loadPublicSiteData(): Promise<{
  content: SiteContentBundle;
  services: ServiceItem[];
  qa: QaEntryItem[];
}> {
  try {
    const db = getDb();
    const [contentRows, serviceRows, qaRows] = await Promise.all([
      db.select().from(siteContent),
      db
        .select()
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(qaEntries)
        .where(eq(qaEntries.isActive, true))
        .orderBy(desc(qaEntries.hitCount), asc(qaEntries.id)),
    ]);

    const mergedContent: SiteContentBundle = { ...UZ_SITE_CONTENT };
    for (const row of contentRows) {
      if (row.sectionKey in mergedContent) {
        (mergedContent as unknown as Record<string, unknown>)[row.sectionKey] =
          row.data;
      }
    }

    return {
      content: mergedContent,
      services: serviceRows.length > 0 ? serviceRows : UZ_SERVICES,
      qa:
        qaRows.length > 0
          ? qaRows.map((item) => ({
              id: item.id,
              question: item.question,
              answer: item.answer,
              keywords: item.keywords,
              source: item.source,
              isActive: item.isActive,
              hitCount: item.hitCount,
            }))
          : UZ_QA_ENTRIES,
    };
  } catch (error) {
    console.warn("Falling back to default site data:", error);
    return {
      content: UZ_SITE_CONTENT,
      services: UZ_SERVICES,
      qa: UZ_QA_ENTRIES,
    };
  }
}
