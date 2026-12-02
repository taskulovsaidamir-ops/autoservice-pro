import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { chatMessages, getDb, qaEntries } from "@/db";

const patchMessageSchema = z.object({
  content: z.string().trim().min(1, "Текст сообщения не может быть пустым").max(2000),
  syncQa: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const messageId = Number(id);
    if (!Number.isInteger(messageId) || messageId <= 0) {
      return NextResponse.json({ error: "Некорректный ID сообщения" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = patchMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(chatMessages)
      .set({
        content: parsed.data.content,
        isEdited: true,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, messageId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
    }

    if (parsed.data.syncQa && updated.role === "assistant" && updated.qaEntryId) {
      await db
        .update(qaEntries)
        .set({
          answer: parsed.data.content,
          updatedAt: new Date(),
        })
        .where(eq(qaEntries.id, updated.qaEntryId));
    }

    return NextResponse.json({ message: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось обновить сообщение";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const messageId = Number(id);
    if (!Number.isInteger(messageId) || messageId <= 0) {
      return NextResponse.json({ error: "Некорректный ID сообщения" }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(chatMessages)
      .where(eq(chatMessages.id, messageId))
      .returning({ id: chatMessages.id });

    if (!deleted) {
      return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось удалить сообщение";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
