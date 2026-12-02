import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { feedbackRequests, getDb } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { sendFeedbackToTelegram } from "@/lib/telegram";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { id } = await context.params;
    const requestId = Number(id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json(
        { error: "Некорректный ID заявки" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [existing] = await db
      .select()
      .from(feedbackRequests)
      .where(eq(feedbackRequests.id, requestId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }

    const tgResult = await sendFeedbackToTelegram(existing);
    const [updated] = await db
      .update(feedbackRequests)
      .set({
        telegramSent: tgResult.sent,
        telegramError: tgResult.error ?? null,
        updatedAt: new Date(),
      })
      .where(eq(feedbackRequests.id, requestId))
      .returning();

    return NextResponse.json({ request: updated });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Не удалось повторно отправить заявку";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
