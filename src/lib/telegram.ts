import crypto from "node:crypto";
import type { FeedbackRequestRow } from "@/db/schema";

export interface TelegramWebAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export interface InitDataVerificationResult {
  valid: boolean;
  user?: TelegramWebAppUser;
  reason?: string;
}

/**
 * Verifies Telegram Mini App initData signature according to Telegram WebApp spec:
 * secret_key = HMAC_SHA256("WebAppData", bot_token)
 * hash = HMAC_SHA256(secret_key, data_check_string)
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string
): InitDataVerificationResult {
  if (!initData || !botToken) {
    return { valid: false, reason: "Missing initData or botToken" };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, reason: "Missing hash in initData" };
  }

  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const expectedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const hashBuf = Buffer.from(hash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (
    hashBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(hashBuf, expectedBuf)
  ) {
    return { valid: false, reason: "Invalid initData HMAC signature" };
  }

  const userRaw = params.get("user");
  let user: TelegramWebAppUser | undefined;
  if (userRaw) {
    try {
      user = JSON.parse(userRaw) as TelegramWebAppUser;
    } catch {
      user = undefined;
    }
  }

  return { valid: true, user };
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export async function sendFeedbackToTelegram(
  feedback: FeedbackRequestRow
): Promise<{ sent: boolean; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return {
      sent: false,
      error:
        "Не заданы TELEGRAM_BOT_TOKEN или TELEGRAM_ADMIN_CHAT_ID в .env.local",
    };
  }

  const sourceLabel =
    feedback.source === "telegram_mini_app" ? "Telegram Mini App" : "Сайт";

  const lines = [
    `<b>Новая заявка #${feedback.id} · APEX AUTO</b>`,
    `<b>Источник:</b> ${escapeHtml(sourceLabel)}`,
    `<b>Клиент:</b> ${escapeHtml(feedback.name)}`,
    `<b>Телефон:</b> <code>${escapeHtml(feedback.phone)}</code>`,
    feedback.carModel
      ? `<b>Автомобиль:</b> ${escapeHtml(feedback.carModel)}`
      : null,
    feedback.serviceTitle
      ? `<b>Услуга:</b> ${escapeHtml(feedback.serviceTitle)}`
      : null,
    feedback.telegramUsername
      ? `<b>Telegram:</b> @${escapeHtml(feedback.telegramUsername)}`
      : null,
    `<b>Комментарий:</b> ${escapeHtml(feedback.message)}`,
  ].filter(Boolean);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      return {
        sent: false,
        error: `Telegram API ${response.status}: ${errorText.slice(0, 180)}`,
      };
    }

    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      error:
        error instanceof Error
          ? error.message
          : "Сетевая ошибка при отправке в Telegram",
    };
  }
}
