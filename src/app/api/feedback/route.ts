import { desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { feedbackRequests, getDb } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatUzPhone, isValidUzPhone } from "@/lib/format";
import {
  sendFeedbackToTelegram,
  verifyTelegramInitData,
} from "@/lib/telegram";

const createFeedbackSchema = z.object({
  name: z.string().trim().min(2, "Укажите имя").max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidUzPhone, "Введите номер в формате +998 (XX) XXX-XX-XX"),
  carModel: z.string().trim().max(120).optional().default(""),
  serviceTitle: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(4, "Опишите ваш запрос").max(2000),
  source: z.enum(["web", "telegram_mini_app"]).optional().default("web"),
  initData: z.string().max(4096).optional(),
  telegramUserId: z.string().trim().max(64).optional(),
  telegramUsername: z.string().trim().max(64).optional(),
});

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(feedbackRequests)
      .orderBy(desc(feedbackRequests.id))
      .limit(100);
    return NextResponse.json({ requests: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось загрузить заявки";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные заявки" },
        { status: 400 }
      );
    }

    let verifiedUserId = parsed.data.telegramUserId ?? null;
    let verifiedUsername = parsed.data.telegramUsername ?? null;

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (parsed.data.initData && botToken) {
      const check = verifyTelegramInitData(parsed.data.initData, botToken);
      if (check.valid && check.user) {
        verifiedUserId = String(check.user.id);
        verifiedUsername = check.user.username ?? verifiedUsername;
      }
    }

    const db = getDb();
    const [created] = await db
      .insert(feedbackRequests)
      .values({
        name: parsed.data.name,
        phone: formatUzPhone(parsed.data.phone),
        carModel: parsed.data.carModel,
        serviceTitle: parsed.data.serviceTitle,
        message: parsed.data.message,
        source: parsed.data.source,
        telegramUserId: verifiedUserId,
        telegramUsername: verifiedUsername,
        status: "new",
        telegramSent: false,
      })
      .returning();

    const tgResult = await sendFeedbackToTelegram(created);
    const [updated] = await db
      .update(feedbackRequests)
      .set({
        telegramSent: tgResult.sent,
        telegramError: tgResult.error ?? null,
        updatedAt: new Date(),
      })
      .where(eq(feedbackRequests.id, created.id))
      .returning();

    return NextResponse.json({ request: updated ?? created }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Не удалось сохранить заявку";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
