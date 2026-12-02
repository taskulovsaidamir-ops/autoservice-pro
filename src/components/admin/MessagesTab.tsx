"use client";

import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import type { ChatMessageItem } from "@/lib/default-data";

interface MessagesTabProps {
  messages: ChatMessageItem[];
  onEditMessage: (id: number, content: string) => Promise<void>;
  onDeleteMessage: (id: number) => Promise<void>;
}

export function MessagesTab({
  messages,
  onEditMessage,
  onDeleteMessage,
}: MessagesTabProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  const startEdit = (msg: ChatMessageItem) => {
    setEditingId(msg.id);
    setEditingText(msg.content);
  };

  const saveEdit = async (id: number) => {
    if (!editingText.trim()) return;
    await onEditMessage(id, editingText.trim());
    setEditingId(null);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-lg font-bold text-[var(--ink)]">
          Сообщения ИИ-ассистента
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Здесь отображаются диалоги посетителей с ассистентом. Вы можете
          отредактировать или удалить любое сообщение.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
          Сообщений пока нет.
        </div>
      ) : (
        messages.map((msg) => {
          const isEditing = editingId === msg.id;
          return (
            <div
              key={msg.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      msg.role === "user"
                        ? "bg-[var(--surface-dark)] text-[var(--ink-on-dark)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    {msg.role === "user" ? "Клиент" : "Ассистент"}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                    Источник: {msg.source}
                  </span>
                  {msg.isEdited && (
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      (изменено)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(msg)}
                    className="rounded-md border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                    aria-label="Редактировать сообщение"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteMessage(msg.id)}
                    className="rounded-md border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
                    aria-label="Удалить сообщение"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-3 space-y-2">
                  <textarea
                    rows={3}
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-2.5 text-sm text-[var(--ink)]"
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
                      onClick={() => void saveEdit(msg.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--surface)]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Сохранить
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink)]">
                  {msg.content}
                </p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
