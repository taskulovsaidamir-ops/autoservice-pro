import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, qaEntries } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { extractKeywords, normalizeQuestion } from "@/lib/qa-matcher";

const createQaSchema = z.object({
  question: z.string().trim().min(2).max(500),
  answer: z.string().trim().min(2).max(3000),
  keywords: z.array(z.string().trim().min(1)).optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(qaEntries)
      .orderBy(desc(qaEntries.id));
    return NextResponse.json({ entries: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить базу Q&A";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const parsed = createQaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные Q&A" },
        { status: 400 }
      );
    }

    const db = getDb();
    const keywords =
      parsed.data.keywords && parsed.data.keywords.length > 0
        ? parsed.data.keywords
        : extractKeywords(parsed.data.question);

    const [created] = await db
      .insert(qaEntries)
      .values({
        question: parsed.data.question,
        normalizedQuestion: normalizeQuestion(parsed.data.question),
        answer: parsed.data.answer,
        keywords,
        source: "admin",
        isActive: parsed.data.isActive ?? true,
        hitCount: 0,
      })
      .returning();

    return NextResponse.json({ entry: created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось создать запись Q&A";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
