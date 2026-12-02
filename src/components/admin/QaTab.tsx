"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Check, Database, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import type { QaEntryItem } from "@/lib/default-data";

interface QaTabProps {
  entries: QaEntryItem[];
  onCreateQa: (item: {
    question: string;
    answer: string;
    keywords: string[];
  }) => Promise<void>;
  onUpdateQa: (
    id: number,
    patch: Partial<Pick<QaEntryItem, "question" | "answer" | "keywords" | "isActive">>
  ) => Promise<void>;
  onDeleteQa: (id: number) => Promise<void>;
}

export function QaTab({
  entries,
  onCreateQa,
  onUpdateQa,
  onDeleteQa,
}: QaTabProps) {
  const [sourceFilter, setSourceFilter] = useState<"all" | "admin" | "ai">("all");
  const [search, setSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [keywordsInput, setKeywordsInput] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (sourceFilter !== "all" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [entries, sourceFilter, search]);

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const keywords = keywordsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await onCreateQa({
      question: question.trim(),
      answer: answer.trim(),
      keywords,
    });
    setQuestion("");
    setAnswer("");
    setKeywordsInput("");
  };

  const startEdit = (item: QaEntryItem) => {
    setEditingId(item.id);
    setEditQuestion(item.question);
    setEditAnswer(item.answer);
  };

  const saveEdit = async (id: number) => {
    if (!editQuestion.trim() || !editAnswer.trim()) return;
    await onUpdateQa(id, {
      question: editQuestion.trim(),
      answer: editAnswer.trim(),
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2 className="text-lg font-bold text-[var(--ink)]">
          Добавить вопрос-ответ в базу знаний ассистента
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Если вопрос найден в этой базе, ассистент выдаст ответ мгновенно без
          вызова внешнего ИИ. Новые ответы от ИИ также сохраняются сюда.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Вопрос клиента
            </span>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Например: Сколько стоит развал-схождение?"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Ответ (с ценами в UZS)
            </span>
            <textarea
              required
              rows={2}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Например: 3D развал-схождение стоит от 220 000 сум за ось."
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Ключевые слова (через запятую)
            </span>
            <input
              type="text"
              value={keywordsInput}
              onChange={(e) => setKeywordsInput(e.target.value)}
              placeholder="развал, схождение, колёса, 3d"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--surface)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>Добавить в базу Q&A</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "admin", "ai"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSourceFilter(tab)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                sourceFilter === tab
                  ? "border-[var(--surface-dark)] bg-[var(--surface-dark)] text-[var(--ink-on-dark)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)]"
              }`}
            >
              {tab === "all"
                ? "Все записи"
                : tab === "admin"
                ? "Добавлено админом"
                : "Сохранено от ИИ"}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по вопросам и ответам..."
          className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)] sm:w-64"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const isEditing = editingId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {item.source === "admin" ? (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--success-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--success)]">
                      <Database className="h-3 w-3" />
                      Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                      <Sparkles className="h-3 w-3" />
                      AI (автозапись)
                    </span>
                  )}
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    Совпадений: {item.hitCount}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-md border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    aria-label="Редактировать Q&A"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteQa(item.id)}
                    className="rounded-md border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
                    aria-label="Удалить Q&A"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-3 space-y-3">
                  <input
                    type="text"
                    value={editQuestion}
                    onChange={(e) => setEditQuestion(e.target.value)}
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--ink)]"
                  />
                  <textarea
                    rows={3}
                    value={editAnswer}
                    onChange={(e) => setEditAnswer(e.target.value)}
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-semibold"
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={() => void saveEdit(item.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--surface)]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Сохранить
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="mt-2 text-sm font-bold text-[var(--ink)]">
                    {item.question}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">
                    {item.answer}
                  </p>
                  {item.keywords.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[var(--surface-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
