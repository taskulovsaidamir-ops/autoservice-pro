import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, qaEntries } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { normalizeQuestion } from "@/lib/qa-matcher";

const updateQaSchema = z.object({
  question: z.string().trim().min(2).max(500).optional(),
  answer: z.string().trim().min(2).max(3000).optional(),
  keywords: z.array(z.string().trim().min(1)).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const qaId = Number(id);
    if (!Number.isInteger(qaId) || qaId <= 0) {
      return NextResponse.json({ error: "Некорректный ID Q&A" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const updatePayload: Record<string, unknown> = {
      ...parsed.data,
      updatedAt: new Date(),
    };
    if (parsed.data.question) {
      updatePayload.normalizedQuestion = normalizeQuestion(parsed.data.question);
    }

    const [updated] = await db
      .update(qaEntries)
      .set(updatePayload)
      .where(eq(qaEntries.id, qaId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Запись Q&A не найдена" }, { status: 404 });
    }

    return NextResponse.json({ entry: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось обновить запись Q&A";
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
    const qaId = Number(id);
    if (!Number.isInteger(qaId) || qaId <= 0) {
      return NextResponse.json({ error: "Некорректный ID Q&A" }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(qaEntries)
      .where(eq(qaEntries.id, qaId))
      .returning({ id: qaEntries.id });

    if (!deleted) {
      return NextResponse.json({ error: "Запись Q&A не найдена" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось удалить запись Q&A";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
