import { NextRequest, NextResponse } from "next/server";

interface TelegramUpdate {
  message?: {
    chat?: {
      id: number;
      first_name?: string;
    };
    text?: string;
  };
}

const DEFAULT_MINI_APP_URL = "https://autoservice-pro-xi.vercel.app";

async function sendTelegramReply(
  botToken: string,
  payload: Record<string, unknown>
) {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function POST(request: NextRequest) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!botToken) {
    return NextResponse.json({ ok: true });
  }

  try {
    const update = (await request.json()) as TelegramUpdate;
    const chatId = update.message?.chat?.id;
    const text = update.message?.text?.trim() ?? "";

    if (!chatId) {
      return NextResponse.json({ ok: true });
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_MINI_APP_URL;

    if (text.startsWith("/id")) {
      await sendTelegramReply(botToken, {
        chat_id: chatId,
        parse_mode: "HTML",
        text: `Ваш <b>TELEGRAM_ADMIN_CHAT_ID</b>:\n<code>${chatId}</code>`,
      });
      return NextResponse.json({ ok: true });
    }

    if (text.startsWith("/start")) {
      const firstName = update.message?.chat?.first_name
        ? `, ${update.message.chat.first_name}`
        : "";
      await sendTelegramReply(botToken, {
        chat_id: chatId,
        parse_mode: "HTML",
        text: [
          `Здравствуйте${firstName}! Добро пожаловать в техцентр <b>APEX AUTO</b>.`,
          "",
          "Нажмите кнопку ниже, чтобы открыть каталог услуг с ценами в UZS, задать вопрос ИИ-ассистенту или записаться на сервис.",
          "",
          `<i>Для администратора: ваш Chat ID —</i> <code>${chatId}</code>`,
        ].join("\n"),
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "Открыть автосервис (Mini App)",
                web_app: { url: appUrl },
              },
            ],
          ],
        },
      });
      return NextResponse.json({ ok: true });
    }

    await sendTelegramReply(botToken, {
      chat_id: chatId,
      parse_mode: "HTML",
      text: "Откройте приложение автосервиса кнопкой ниже или используйте /id чтобы узнать свой Chat ID.",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Открыть автосервис (Mini App)",
              web_app: { url: appUrl },
            },
          ],
        ],
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    webhook: "telegram",
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim()),
  });
}
