"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  FileText,
  Inbox,
  Lock,
  LogOut,
  MessageSquare,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ContentTab } from "@/components/admin/ContentTab";
import { FeedbackTab } from "@/components/admin/FeedbackTab";
import { MessagesTab } from "@/components/admin/MessagesTab";
import { QaTab } from "@/components/admin/QaTab";
import { ServicesTab } from "@/components/admin/ServicesTab";
import {
  UZ_SITE_CONTENT,
  type ChatMessageItem,
  type FeedbackRequestItem,
  type QaEntryItem,
  type ServiceItem,
  type SiteContentBundle,
} from "@/lib/default-data";

type AdminTab = "content" | "services" | "qa" | "messages" | "feedback";

const TABS: Array<{ id: AdminTab; label: string; icon: typeof FileText }> = [
  { id: "content", label: "Контент сайта", icon: FileText },
  { id: "services", label: "Услуги (UZS)", icon: Wrench },
  { id: "qa", label: "База Q&A", icon: Database },
  { id: "messages", label: "Сообщения чата", icon: MessageSquare },
  { id: "feedback", label: "Заявки", icon: Inbox },
];

export function AdminDashboardClient() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("content");

  const [content, setContent] = useState<SiteContentBundle>(UZ_SITE_CONTENT);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [qaEntries, setQaEntries] = useState<QaEntryItem[]>([]);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRequestItem[]>([]);

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    setActionError(null);
    try {
      const [contentRes, servicesRes, qaRes, messagesRes, feedbackRes] =
        await Promise.all([
          fetch("/api/site-content"),
          fetch("/api/services?all=true"),
          fetch("/api/qa"),
          fetch("/api/admin/messages"),
          fetch("/api/feedback"),
        ]);

      if (contentRes.ok) {
        const d = await contentRes.json();
        if (d.content) setContent(d.content);
      }
      if (servicesRes.ok) {
        const d = await servicesRes.json();
        if (Array.isArray(d.services)) setServices(d.services);
      }
      if (qaRes.ok) {
        const d = await qaRes.json();
        if (Array.isArray(d.entries)) setQaEntries(d.entries);
      }
      if (messagesRes.ok) {
        const d = await messagesRes.json();
        if (Array.isArray(d.messages)) setMessages(d.messages);
      }
      if (feedbackRes.ok) {
        const d = await feedbackRes.json();
        if (Array.isArray(d.requests)) setFeedback(d.requests);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Ошибка загрузки данных из Neon"
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const ok = Boolean(data.authenticated);
        setIsAuthenticated(ok);
        setCheckingSession(false);
        if (ok) {
          void loadAllAdminData();
        }
      })
      .catch(() => {
        if (!cancelled) setCheckingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAllAdminData]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    if (!password.trim()) {
      setAuthError("Введите пароль администратора.");
      return;
    }

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Неверный пароль");
        return;
      }
      setIsAuthenticated(true);
      setPassword("");
      await loadAllAdminData();
    } catch {
      setAuthError("Не удалось выполнить вход.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAuthenticated(false);
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-sm text-[var(--ink-muted)]">
        Проверка сессии администратора...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
        <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--surface-dark)] text-[var(--ink-on-dark)]">
              <Lock className="h-5 w-5 text-[var(--accent)]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--ink)]">
                Админ-панель APEX AUTO
              </h1>
              <p className="text-xs text-[var(--ink-muted)]">
                Управление контентом, ценами в UZS, Q&A и заявками
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3 text-xs font-medium text-[var(--danger)]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Пароль администратора
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль из .env.local"
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            <button
              type="submit"
              className="w-full rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--surface)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Войти в панель управления
            </button>
          </form>

          <div className="mt-5 border-t border-[var(--border)] pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Вернуться на сайт</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--surface-dark)] font-mono text-xs font-bold text-[var(--ink-on-dark)]">
              AX
            </span>
            <div>
              <h1 className="text-sm font-bold uppercase tracking-wider text-[var(--ink)]">
                APEX AUTO · Admin
              </h1>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Neon PostgreSQL · Цены в UZS · Номера +998
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              <span>Обновить</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>На сайт</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Выйти</span>
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1280px] gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex shrink-0 items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-[var(--surface-dark)] text-[var(--ink-on-dark)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="adminActiveTab"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-md bg-[var(--surface-dark)]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        {actionError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3.5 text-xs font-medium text-[var(--danger)]"
          >
            {actionError}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === "content" && (
              <ContentTab
                key={JSON.stringify(content.contacts)}
                content={content}
                onSaveSection={async (sectionKey, data) => {
                  const res = await fetch("/api/site-content", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ sectionKey, data }),
                  });
                  if (!res.ok) {
                    const err = await res.json();
                    setActionError(err.error || "Не удалось сохранить секцию");
                    return;
                  }
                  setContent((prev) => ({ ...prev, [sectionKey]: data }));
                }}
              />
            )}

            {activeTab === "services" && (
              <ServicesTab
                services={services}
                onCreateService={async (item) => {
                  const res = await fetch("/api/services", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(item),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось добавить услугу");
                    return;
                  }
                  setServices((prev) => [...prev, data.service]);
                }}
                onToggleService={async (id, isActive) => {
                  const res = await fetch(`/api/services/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isActive }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось обновить услугу");
                    return;
                  }
                  setServices((prev) =>
                    prev.map((s) => (s.id === id ? data.service : s))
                  );
                }}
                onDeleteService={async (id) => {
                  const res = await fetch(`/api/services/${id}`, {
                    method: "DELETE",
                  });
                  if (!res.ok) {
                    const data = await res.json();
                    setActionError(data.error || "Не удалось удалить услугу");
                    return;
                  }
                  setServices((prev) => prev.filter((s) => s.id !== id));
                }}
              />
            )}

            {activeTab === "qa" && (
              <QaTab
                entries={qaEntries}
                onCreateQa={async (item) => {
                  const res = await fetch("/api/qa", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(item),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось добавить Q&A");
                    return;
                  }
                  setQaEntries((prev) => [data.entry, ...prev]);
                }}
                onUpdateQa={async (id, patch) => {
                  const res = await fetch(`/api/qa/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(patch),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось обновить Q&A");
                    return;
                  }
                  setQaEntries((prev) =>
                    prev.map((q) => (q.id === id ? data.entry : q))
                  );
                }}
                onDeleteQa={async (id) => {
                  const res = await fetch(`/api/qa/${id}`, {
                    method: "DELETE",
                  });
                  if (!res.ok) {
                    const data = await res.json();
                    setActionError(data.error || "Не удалось удалить Q&A");
                    return;
                  }
                  setQaEntries((prev) => prev.filter((q) => q.id !== id));
                }}
              />
            )}

            {activeTab === "messages" && (
              <MessagesTab
                messages={messages}
                onEditMessage={async (id, newText) => {
                  const res = await fetch(`/api/messages/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ content: newText, syncQa: true }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось изменить сообщение");
                    return;
                  }
                  setMessages((prev) =>
                    prev.map((m) => (m.id === id ? data.message : m))
                  );
                }}
                onDeleteMessage={async (id) => {
                  const res = await fetch(`/api/messages/${id}`, {
                    method: "DELETE",
                  });
                  if (!res.ok) {
                    const data = await res.json();
                    setActionError(data.error || "Не удалось удалить сообщение");
                    return;
                  }
                  setMessages((prev) => prev.filter((m) => m.id !== id));
                }}
              />
            )}

            {activeTab === "feedback" && (
              <FeedbackTab
                requests={feedback}
                onChangeStatus={async (id, status) => {
                  const res = await fetch(`/api/feedback/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(data.error || "Не удалось обновить статус");
                    return;
                  }
                  setFeedback((prev) =>
                    prev.map((f) => (f.id === id ? data.request : f))
                  );
                }}
                onResendTelegram={async (id) => {
                  const res = await fetch(`/api/feedback/${id}/resend`, {
                    method: "POST",
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setActionError(
                      data.error || "Не удалось повторно отправить в Telegram"
                    );
                    return;
                  }
                  setFeedback((prev) =>
                    prev.map((f) => (f.id === id ? data.request : f))
                  );
                }}
                onDeleteRequest={async (id) => {
                  const res = await fetch(`/api/feedback/${id}`, {
                    method: "DELETE",
                  });
                  if (!res.ok) {
                    const data = await res.json();
                    setActionError(data.error || "Не удалось удалить заявку");
                    return;
                  }
                  setFeedback((prev) => prev.filter((f) => f.id !== id));
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
