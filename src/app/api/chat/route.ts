import { asc, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  chatMessages,
  chatSessions,
  getDb,
  qaEntries,
  services,
  siteContent,
  type ContactsContent,
} from "@/db";
import { generateAutoServiceAnswer } from "@/lib/ai";
import { UZ_SITE_CONTENT } from "@/lib/default-data";
import {
  extractKeywords,
  findBestQaMatch,
  normalizeQuestion,
} from "@/lib/qa-matcher";

const chatPostSchema = z.object({
  sessionId: z.string().uuid().optional(),
  message: z.string().trim().min(1, "Введите сообщение").max(1500),
});

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ sessionId: null, messages: [] });
    }

    const uuidCheck = z.string().uuid().safeParse(sessionId);
    if (!uuidCheck.success) {
      return NextResponse.json({ sessionId: null, messages: [] });
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, uuidCheck.data))
      .orderBy(asc(chatMessages.id));

    return NextResponse.json({
      sessionId: uuidCheck.data,
      messages: rows,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить историю чата";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = chatPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректный запрос" },
        { status: 400 }
      );
    }

    const db = getDb();
    let activeSessionId = parsed.data.sessionId;

    if (activeSessionId) {
      const existing = await db
        .select({ id: chatSessions.id })
        .from(chatSessions)
        .where(eq(chatSessions.id, activeSessionId))
        .limit(1);
      if (existing.length === 0) {
        activeSessionId = undefined;
      }
    }

    if (!activeSessionId) {
      const [createdSession] = await db
        .insert(chatSessions)
        .values({})
        .returning({ id: chatSessions.id });
      activeSessionId = createdSession.id;
    } else {
      await db
        .update(chatSessions)
        .set({ updatedAt: new Date() })
        .where(eq(chatSessions.id, activeSessionId));
    }

    const [userMessage] = await db
      .insert(chatMessages)
      .values({
        sessionId: activeSessionId,
        role: "user",
        content: parsed.data.message,
        source: "user",
      })
      .returning();

    // 1. Search in admin Q&A database first
    const activeQaEntries = await db
      .select()
      .from(qaEntries)
      .where(eq(qaEntries.isActive, true));

    const match = findBestQaMatch(parsed.data.message, activeQaEntries);

    if (match) {
      await db
        .update(qaEntries)
        .set({
          hitCount: sql`${qaEntries.hitCount} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(qaEntries.id, match.entry.id));

      const [assistantMessage] = await db
        .insert(chatMessages)
        .values({
          sessionId: activeSessionId,
          role: "assistant",
          content: match.entry.answer,
          source: "admin_db",
          qaEntryId: match.entry.id,
        })
        .returning();

      return NextResponse.json({
        sessionId: activeSessionId,
        userMessage,
        assistantMessage,
        matchedFrom: "admin_db",
      });
    }

    // 2. No match in admin DB -> call AI agent and auto-persist Q&A pair
    const [allServices, contactsRows] = await Promise.all([
      db.select().from(services).where(eq(services.isActive, true)),
      db
        .select()
        .from(siteContent)
        .where(eq(siteContent.sectionKey, "contacts"))
        .limit(1),
    ]);

    const contacts =
      (contactsRows[0]?.data as ContactsContent | undefined) ??
      UZ_SITE_CONTENT.contacts;

    const aiResult = await generateAutoServiceAnswer(parsed.data.message, {
      services: allServices,
      contacts,
    });

    const [createdQa] = await db
      .insert(qaEntries)
      .values({
        question: parsed.data.message,
        normalizedQuestion: normalizeQuestion(parsed.data.message),
        answer: aiResult.answer,
        keywords: extractKeywords(parsed.data.message),
        source: "ai",
        isActive: true,
        hitCount: 1,
      })
      .returning();

    const [assistantMessage] = await db
      .insert(chatMessages)
      .values({
        sessionId: activeSessionId,
        role: "assistant",
        content: aiResult.answer,
        source: "ai",
        qaEntryId: createdQa.id,
      })
      .returning();

    return NextResponse.json({
      sessionId: activeSessionId,
      userMessage,
      assistantMessage,
      matchedFrom: "ai",
      provider: aiResult.provider,
      createdQaId: createdQa.id,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ошибка обработки чата";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
