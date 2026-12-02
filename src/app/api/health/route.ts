import { count, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb, qaEntries, services, siteContent } from "@/db";

export async function GET() {
  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);

    const [{ value: siteContentCount }] = await db
      .select({ value: count() })
      .from(siteContent);
    const [{ value: servicesCount }] = await db
      .select({ value: count() })
      .from(services);
    const [{ value: qaEntriesCount }] = await db
      .select({ value: count() })
      .from(qaEntries);

    return NextResponse.json({
      status: "ok",
      database: "neon-postgres",
      counts: {
        siteContent: siteContentCount,
        services: servicesCount,
        qaEntries: qaEntriesCount,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";
    return NextResponse.json(
      {
        status: "error",
        database: "neon-postgres",
        error: message,
      },
      { status: 500 }
    );
  }
}
