import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";
import type { ContactsContent, ServiceRow } from "@/db/schema";
import { formatUzs } from "@/lib/format";

export interface AiAnswerContext {
  services: ServiceRow[];
  contacts: ContactsContent;
}

export interface AiAnswerResult {
  answer: string;
  provider: "gemini" | "groq" | "fallback";
}

function buildSystemPrompt(context: AiAnswerContext): string {
  const activeServices = context.services
    .filter((s) => s.isActive)
    .map(
      (s) =>
        `- ${s.title} (${s.category}): от ${formatUzs(s.priceFrom)}, время: ${s.duration}`
    )
    .join("\n");

  return [
    `Ты — вежливый и компетентный мастер-консультант техцентра "${context.contacts.brandName}" в Ташкенте (Узбекистан).`,
    "Отвечай кратко, по делу, на русском языке (2–5 предложений).",
    "Все цены указывай строго в узбекских сумах (UZS / сум).",
    "Телефоны указывай в узбекском формате (+998).",
    `Контакты: адрес ${context.contacts.address}, телефон ${context.contacts.phone}, режим работы: ${context.contacts.hours}, Telegram: ${context.contacts.telegram}.`,
    "Актуальный прайс-лист услуг:",
    activeServices || "- Компьютерная диагностика: от 220 000 сум",
    "Если вопрос касается точной поломки, назови ориентировочную цену из прайса в сумах и предложи записаться через форму или по телефону.",
  ].join("\n");
}

async function callGemini(
  question: string,
  systemInstruction: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model,
    contents: question,
    config: {
      systemInstruction,
      temperature: 0.4,
      maxOutputTokens: 450,
    },
  });

  const text = response.text?.trim();
  return text || null;
}

async function callGroq(
  question: string,
  systemInstruction: string
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const groq = new Groq({ apiKey });
  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.4,
    max_tokens: 450,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: question },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  return text || null;
}

/**
 * Generates an answer using Gemini 3.1 Flash-Lite or Groq (with cross-provider fallback),
 * or a deterministic price-grounded response if external LLM APIs are unavailable.
 */
export async function generateAutoServiceAnswer(
  question: string,
  context: AiAnswerContext
): Promise<AiAnswerResult> {
  const systemInstruction = buildSystemPrompt(context);
  const preferred =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "groq" ? "groq" : "gemini";

  const order: Array<"gemini" | "groq"> =
    preferred === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];

  for (const provider of order) {
    try {
      const text =
        provider === "gemini"
          ? await callGemini(question, systemInstruction)
          : await callGroq(question, systemInstruction);
      if (text) {
        return { answer: text, provider };
      }
    } catch (error) {
      console.warn(`AI provider ${provider} failed:`, error);
    }
  }

  const firstService = context.services.find((s) => s.isActive);
  const examplePrice = firstService
    ? `${firstService.title} — от ${formatUzs(firstService.priceFrom)}`
    : "компьютерная диагностика — от 220 000 сум";

  return {
    answer: `Благодарим за вопрос! В техцентре ${context.contacts.brandName} (${context.contacts.address}) мы подберём точное решение после осмотра: например, ${examplePrice}. Вы можете оставить заявку с номером +998 в форме ниже или позвонить нам по номеру ${context.contacts.phone} (${context.contacts.hours}).`,
    provider: "fallback",
  };
}
