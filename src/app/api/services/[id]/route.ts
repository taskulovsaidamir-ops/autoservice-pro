import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, services } from "@/db";
import { requireAdmin } from "@/lib/auth";

const updateServiceSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(4).max(1000).optional(),
  priceFrom: z.number().int().min(0).optional(),
  duration: z.string().trim().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json({ error: "Некорректный ID услуги" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(services)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(services.id, serviceId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
    }

    return NextResponse.json({ service: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось обновить услугу";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      return NextResponse.json({ error: "Некорректный ID услуги" }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(services)
      .where(eq(services.id, serviceId))
      .returning({ id: services.id });

    if (!deleted) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось удалить услугу";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
