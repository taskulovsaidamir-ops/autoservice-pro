import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { chatMessages, getDb } from "@/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.id))
      .limit(100);
    return NextResponse.json({ messages: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить сообщения";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
