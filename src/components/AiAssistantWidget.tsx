"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot,
  Check,
  Database,
  MessageSquareText,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Magnetic } from "@/components/motion/Magnetic";
import type { ChatMessageItem, QaEntryItem } from "@/lib/default-data";

interface AiAssistantWidgetProps {
  initialQa: QaEntryItem[];
  externalPrompt?: { id: number; text: string } | null;
}

const SESSION_STORAGE_KEY = "apex_chat_session_id";

const QUICK_PROMPTS = [
  "Сколько стоит компьютерная диагностика?",
  "Какой у вас график работы и адрес?",
  "Сколько стоит замена масла?",
];

const WELCOME_MESSAGE: ChatMessageItem = {
  id: -1,
  sessionId: "welcome",
  role: "assistant",
  content:
    "Здравствуйте! Я ИИ-консультант техцентра APEX AUTO. Сначала проверяю готовую базу ответов техцентра, а если ответа нет — подключаю Gemini и сохраняю ответ в базу знаний. Спрашивайте!",
  source: "admin_db",
  qaEntryId: null,
  isEdited: false,
  createdAt: "",
};

export function AiAssistantWidget({
  initialQa,
  externalPrompt,
}: AiAssistantWidgetProps) {
  void initialQa;
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([WELCOME_MESSAGE]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const lastPromptIdRef = useRef<number | null>(null);
  const tempIdRef = useRef<number>(-100);

  useEffect(() => {
    const savedSessionId =
      typeof window !== "undefined"
        ? window.localStorage.getItem(SESSION_STORAGE_KEY)
        : null;

    if (!savedSessionId) return;

    let cancelled = false;
    fetch(`/api/chat?sessionId=${encodeURIComponent(savedSessionId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.sessionId) {
          setSessionId(data.sessionId);
        }
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages([WELCOME_MESSAGE, ...data.messages]);
        }
      })
      .catch(() => {
        // Ignore history load errors and allow starting a fresh chat
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const submitQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setChatError(null);
    const optimisticId = tempIdRef.current--;
    const optimisticMessage: ChatMessageItem = {
      id: optimisticId,
      sessionId: sessionId ?? "pending",
      role: "user",
      content: trimmed,
      source: "user",
      qaEntryId: null,
      isEdited: false,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInputValue("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId ?? undefined,
          message: trimmed,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Ошибка ответа ассистента");
      }

      if (data.sessionId) {
        setSessionId(data.sessionId);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(SESSION_STORAGE_KEY, data.sessionId);
        }
      }

      const savedUserMessage: ChatMessageItem = data.userMessage;
      const savedAssistantMessage: ChatMessageItem = data.assistantMessage;

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticId),
        savedUserMessage,
        savedAssistantMessage,
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      setChatError(
        err instanceof Error ? err.message : "Не удалось получить ответ"
      );
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (!externalPrompt || externalPrompt.id === lastPromptIdRef.current) {
      return;
    }
    lastPromptIdRef.current = externalPrompt.id;
    const timer = setTimeout(() => {
      setIsOpen(true);
      void submitQuestion(externalPrompt.text);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt]);

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitQuestion(inputValue);
  };

  const startEdit = (msg: ChatMessageItem) => {
    setEditingId(msg.id);
    setEditingText(msg.content);
  };

  const saveEdit = async (id: number) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;

    if (id < 0) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, content: trimmed, isEdited: true } : m
        )
      );
      setEditingId(null);
      setEditingText("");
      return;
    }

    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Не удалось обновить сообщение");
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === id ? data.message : m))
      );
      setEditingId(null);
      setEditingText("");
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Ошибка редактирования"
      );
    }
  };

  const deleteMessage = async (id: number) => {
    if (id < 0) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      return;
    }

    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Не удалось удалить сообщение");
      }

      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditingText("");
      }
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="ИИ-ассистент автосервиса"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[520px] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <header className="flex items-center justify-between border-b border-[var(--border-dark)] bg-[var(--surface-dark)] px-4 py-3.5 text-[var(--ink-on-dark)]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--surface)]">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold leading-none">
                    Ассистент APEX AUTO
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--ink-on-dark-muted)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
                    Онлайн · База знаний + Gemini
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Свернуть чат ассистента"
                onClick={() => setIsOpen(false)}
                className="rounded-md p-1.5 text-[var(--ink-on-dark-muted)] transition-colors hover:bg-[var(--surface-dark-elevated)] hover:text-[var(--ink-on-dark)]"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="border-b border-[var(--border)] bg-[var(--bg)] px-3 py-2">
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitQuestion(prompt)}
                    className="shrink-0 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)] p-3.5">
              {chatError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]"
                >
                  {chatError}
                </div>
              )}

              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const isEditing = editingId === msg.id;
                const canMutate = msg.id > 0;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    data-testid="chat-message-item"
                    className={`flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`group max-w-[88%] rounded-xl border px-3.5 py-2.5 text-sm ${
                        isUser
                          ? "border-[var(--accent)]/60 bg-[var(--accent)] text-[#ffffff]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                          {msg.source === "admin_db" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-[var(--success-soft)] px-1.5 py-0.5 text-[var(--success)]">
                              <Database className="h-2.5 w-2.5" />
                              База админки
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[var(--accent)]">
                              <Sparkles className="h-2.5 w-2.5" />
                              ИИ-ассистент
                            </span>
                          )}
                          {msg.isEdited && (
                            <span className="text-[var(--ink-muted)]">
                              (изменено)
                            </span>
                          )}
                        </div>
                      )}

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            aria-label="Редактировать текст сообщения"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full rounded border border-[var(--border)] bg-[var(--bg)] p-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--ink)]"
                            >
                              Отмена
                            </button>
                            <button
                              type="button"
                              onClick={() => void saveEdit(msg.id)}
                              className="inline-flex items-center gap-1 rounded bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--surface)]"
                            >
                              <Check className="h-3 w-3" />
                              Сохранить
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {msg.content}
                        </p>
                      )}

                      {!isEditing && canMutate && (
                        <div
                          className={`mt-1.5 flex items-center justify-end gap-2 text-[11px] ${
                            isUser
                              ? "text-[var(--ink-on-dark-muted)]"
                              : "text-[var(--ink-muted)]"
                          }`}
                        >
                          {isUser && msg.isEdited && <span>(изменено)</span>}
                          <button
                            type="button"
                            title="Редактировать сообщение"
                            aria-label="Редактировать сообщение"
                            onClick={() => startEdit(msg)}
                            className="rounded p-0.5 transition-colors hover:text-[var(--accent)]"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            title="Удалить сообщение"
                            aria-label="Удалить сообщение"
                            onClick={() => void deleteMessage(msg.id)}
                            className="rounded p-0.5 transition-colors hover:text-[var(--danger)]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {isSending && (
                <div className="flex items-start">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs text-[var(--ink-muted)]">
                    Ассистент ищет ответ...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <input
                type="text"
                aria-label="Вопрос ИИ-ассистенту"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Задайте вопрос по ремонту или ценам..."
                className="flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)] sm:text-sm"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                aria-label="Отправить вопрос"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-[#ffffff] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <Magnetic strength={0.22}>
        <motion.button
          type="button"
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={isOpen ? "Закрыть ИИ-ассистента" : "Открыть ИИ-ассистента"}
          className="inline-flex items-center gap-2.5 rounded-full border border-[var(--accent)]/60 bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#ffffff]"
        >
          <MessageSquareText className="h-4 w-4 text-[var(--accent)]" />
          <span>ИИ-ассистент</span>
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--success)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--success)]" />
          </span>
        </motion.button>
      </Magnetic>
    </div>
  );
}
