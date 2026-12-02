import { asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, services } from "@/db";
import { isAdminAuthenticated, requireAdmin } from "@/lib/auth";

const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(4).max(1000),
  priceFrom: z.number().int().min(0),
  duration: z.string().trim().min(1).max(100),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const showAll = request.nextUrl.searchParams.get("all") === "true";
    const isAdmin = showAll ? await isAdminAuthenticated() : false;

    const db = getDb();
    const rows =
      showAll && isAdmin
        ? await db
            .select()
            .from(services)
            .orderBy(asc(services.sortOrder), asc(services.id))
        : await db
            .select()
            .from(services)
            .where(eq(services.isActive, true))
            .orderBy(asc(services.sortOrder), asc(services.id));

    return NextResponse.json({ services: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить услуги";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = createServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные услуги" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(services)
      .values({
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
        priceFrom: parsed.data.priceFrom,
        duration: parsed.data.duration,
        isActive: parsed.data.isActive ?? true,
        sortOrder: parsed.data.sortOrder ?? 0,
      })
      .returning();

    return NextResponse.json({ service: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось создать услугу";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
