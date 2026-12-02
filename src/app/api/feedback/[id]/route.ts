import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { feedbackRequests, getDb } from "@/db";
import { requireAdmin } from "@/lib/auth";

const patchFeedbackSchema = z.object({
  status: z.enum(["new", "in_progress", "done"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const requestId = Number(id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json({ error: "Некорректный ID заявки" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = patchFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный статус" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(feedbackRequests)
      .set({
        status: parsed.data.status,
        updatedAt: new Date(),
      })
      .where(eq(feedbackRequests.id, requestId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    return NextResponse.json({ request: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось обновить заявку";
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
    const requestId = Number(id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json({ error: "Некорректный ID заявки" }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(feedbackRequests)
      .where(eq(feedbackRequests.id, requestId))
      .returning({ id: feedbackRequests.id });

    if (!deleted) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось удалить заявку";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
