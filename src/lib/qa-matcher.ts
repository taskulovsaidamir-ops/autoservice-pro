import type { QaEntryRow } from "@/db/schema";

const STOP_WORDS = new Set([
  "что",
  "где",
  "как",
  "или",
  "для",
  "при",
  "вас",
  "вам",
  "это",
  "если",
  "можно",
  "нужно",
  "сколько",
  "стоит",
  "какой",
  "какие",
  "есть",
]);

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractKeywords(text: string): string[] {
  const normalized = normalizeQuestion(text);
  const tokens = normalized
    .split(" ")
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));
  return Array.from(new Set(tokens)).slice(0, 8);
}

export interface QaMatchResult {
  entry: QaEntryRow;
  score: number;
}

/**
 * Finds the most relevant active Q&A entry from the admin database.
 * Uses exact match, keyword overlap, and normalized token coverage.
 */
export function findBestQaMatch(
  query: string,
  entries: QaEntryRow[]
): QaMatchResult | null {
  const normalizedQuery = normalizeQuestion(query);
  if (!normalizedQuery) return null;

  const queryTokens = normalizedQuery
    .split(" ")
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));

  let best: QaMatchResult | null = null;

  for (const entry of entries) {
    if (!entry.isActive) continue;

    const normalizedTarget =
      entry.normalizedQuestion || normalizeQuestion(entry.question);

    if (normalizedTarget === normalizedQuery) {
      return { entry, score: 1.0 };
    }

    let score = 0;

    // 1. Substring containment when query is specific enough
    if (
      normalizedQuery.length >= 8 &&
      (normalizedTarget.includes(normalizedQuery) ||
        normalizedQuery.includes(normalizedTarget))
    ) {
      score = Math.max(score, 0.85);
    }

    // 2. Keyword hits configured by admin or extracted by AI
    const keywords = Array.isArray(entry.keywords) ? entry.keywords : [];
    const matchedKeywords = keywords.filter((kw) => {
      const normalizedKw = normalizeQuestion(kw);
      return normalizedKw.length >= 2 && normalizedQuery.includes(normalizedKw);
    }).length;

    if (matchedKeywords > 0) {
      score += Math.min(0.7, matchedKeywords * 0.34);
    }

    // 3. Meaningful token overlap between query and stored question
    const targetTokens = normalizedTarget
      .split(" ")
      .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));

    if (queryTokens.length > 0 && targetTokens.length > 0) {
      const overlap = queryTokens.filter((qt) =>
        targetTokens.some((tt) => tt.includes(qt) || qt.includes(tt))
      ).length;
      const coverage =
        overlap / Math.max(Math.min(queryTokens.length, targetTokens.length), 1);
      score += coverage * 0.62;
    }

    const cappedScore = Math.min(0.99, score);
    if (cappedScore >= 0.55 && (!best || cappedScore > best.score)) {
      best = { entry, score: cappedScore };
    }
  }

  return best;
}
