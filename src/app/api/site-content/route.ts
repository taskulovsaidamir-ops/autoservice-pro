import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, siteContent, type SiteSectionData } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { UZ_SITE_CONTENT } from "@/lib/default-data";

const updateSectionSchema = z.object({
  sectionKey: z.enum([
    "hero",
    "stats",
    "about",
    "process",
    "testimonials",
    "contacts",
  ]),
  data: z.record(z.string(), z.unknown()),
});

export async function GET() {
  try {
    const db = getDb();
    const rows = await db.select().from(siteContent);
    const merged: Record<string, SiteSectionData> = { ...UZ_SITE_CONTENT };
    for (const row of rows) {
      merged[row.sectionKey] = row.data;
    }
    return NextResponse.json({ content: merged });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить контент";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = updateSectionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные секции" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .insert(siteContent)
      .values({
        sectionKey: parsed.data.sectionKey,
        data: parsed.data.data as SiteSectionData,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteContent.sectionKey,
        set: {
          data: parsed.data.data as SiteSectionData,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({ section: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось сохранить секцию";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
