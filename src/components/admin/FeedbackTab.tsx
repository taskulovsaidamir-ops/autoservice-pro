"use client";

import { RefreshCw, Send, Trash2 } from "lucide-react";
import type { FeedbackRequestItem } from "@/lib/default-data";

interface FeedbackTabProps {
  requests: FeedbackRequestItem[];
  onChangeStatus: (
    id: number,
    status: FeedbackRequestItem["status"]
  ) => Promise<void>;
  onResendTelegram: (id: number) => Promise<void>;
  onDeleteRequest: (id: number) => Promise<void>;
}

const STATUS_LABELS: Record<FeedbackRequestItem["status"], string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Завершена",
};

export function FeedbackTab({
  requests,
  onChangeStatus,
  onResendTelegram,
  onDeleteRequest,
}: FeedbackTabProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-lg font-bold text-[var(--ink)]">
          Заявки и обратная связь (Сайт + Telegram Mini App)
        </h2>
        <p className="mt-1 text-xs text-[var(--ink-muted)]">
          Каждая заявка с сайта и из Telegram Mini App сохраняется здесь и
          отправляется в подключённого Telegram-бота.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
          Заявок пока нет.
        </div>
      ) : (
        requests.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold text-[var(--ink)]">
                  {item.name}
                </span>
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  {item.phone}
                </span>
                {item.telegramUsername && (
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    @{item.telegramUsername}
                  </span>
                )}
                <span className="rounded bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  {item.source === "telegram_mini_app"
                    ? "Telegram Mini App"
                    : "Сайт"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold ${
                    item.telegramSent
                      ? "bg-[var(--success-soft)] text-[var(--success)]"
                      : "bg-[var(--warning-soft)] text-[var(--warning)]"
                  }`}
                >
                  <Send className="h-3 w-3" />
                  {item.telegramSent
                    ? "Отправлено в Telegram"
                    : "Не отправлено в Telegram"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {!item.telegramSent && (
                  <button
                    type="button"
                    onClick={() => void onResendTelegram(item.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Отправить в TG</span>
                  </button>
                )}

                <select
                  aria-label={`Статус заявки ${item.name}`}
                  value={item.status}
                  onChange={(e) =>
                    void onChangeStatus(
                      item.id,
                      e.target.value as FeedbackRequestItem["status"]
                    )
                  }
                  className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  {(
                    Object.keys(STATUS_LABELS) as Array<
                      FeedbackRequestItem["status"]
                    >
                  ).map((statusKey) => (
                    <option key={statusKey} value={statusKey}>
                      {STATUS_LABELS[statusKey]}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  aria-label={`Удалить заявку ${item.name}`}
                  onClick={() => void onDeleteRequest(item.id)}
                  className="rounded-md border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-[var(--ink-muted)] sm:grid-cols-2">
              <p>
                Автомобиль:{" "}
                <strong className="text-[var(--ink)]">
                  {item.carModel || "Не указан"}
                </strong>
              </p>
              <p>
                Услуга:{" "}
                <strong className="text-[var(--ink)]">
                  {item.serviceTitle || "Консультация"}
                </strong>
              </p>
            </div>

            <p className="mt-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--ink)]">
              {item.message}
            </p>

            {!item.telegramSent && item.telegramError && (
              <p className="mt-2 text-xs text-[var(--warning)]">
                Причина: {item.telegramError}
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
}
