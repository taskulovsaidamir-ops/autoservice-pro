"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  FileText,
  Inbox,
  Lock,
  LogOut,
  MessageSquare,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ContentTab } from "@/components/admin/ContentTab";
import { FeedbackTab } from "@/components/admin/FeedbackTab";
import { MessagesTab } from "@/components/admin/MessagesTab";
import { QaTab } from "@/components/admin/QaTab";
import { ServicesTab } from "@/components/admin/ServicesTab";
import type {
  ChatMessageItem,
  FeedbackRequestItem,
  QaEntryItem,
  ServiceItem,
  SiteContentBundle,
} from "@/lib/default-data";

type AdminTab = "content" | "services" | "qa" | "messages" | "feedback";

interface AdminDashboardClientProps {
  initialContent: SiteContentBundle;
  initialServices: ServiceItem[];
  initialQa: QaEntryItem[];
  initialMessages: ChatMessageItem[];
  initialFeedback: FeedbackRequestItem[];
}

const TABS: Array<{ id: AdminTab; label: string; icon: typeof FileText }> = [
  { id: "content", label: "Контент сайта", icon: FileText },
  { id: "services", label: "Услуги (UZS)", icon: Wrench },
  { id: "qa", label: "База Q&A", icon: Database },
  { id: "messages", label: "Сообщения чата", icon: MessageSquare },
  { id: "feedback", label: "Заявки", icon: Inbox },
];

export function AdminDashboardClient({
  initialContent,
  initialServices,
  initialQa,
  initialMessages,
  initialFeedback,
}: AdminDashboardClientProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("content");

  const [content, setContent] = useState<SiteContentBundle>(initialContent);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [qaEntries, setQaEntries] = useState<QaEntryItem[]>(initialQa);
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [feedback, setFeedback] =
    useState<FeedbackRequestItem[]>(initialFeedback);

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    if (!password.trim()) {
      setAuthError("Введите пароль администратора.");
      return;
    }
    // На Шаге 3 (визуальный этап) открываем UI-предпросмотр; на Шаге 4 подключим проверку через /api/admin/login
    setIsAuthenticated(true);
    setPassword("");
  };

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
            <div className="mt-4 rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3 text-xs font-medium text-[var(--danger)]">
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
                placeholder="Введите пароль (например: apex-admin-2026)"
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
                Цены в UZS · Номера +998 · Q&A и Заявки
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>На сайт</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsAuthenticated(false)}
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
                content={content}
                onSaveSection={async (sectionKey, data) => {
                  setContent((prev) => ({ ...prev, [sectionKey]: data }));
                }}
              />
            )}

            {activeTab === "services" && (
              <ServicesTab
                services={services}
                onCreateService={async (item) => {
                  setServices((prev) => [
                    ...prev,
                    { ...item, id: Date.now() },
                  ]);
                }}
                onToggleService={async (id, isActive) => {
                  setServices((prev) =>
                    prev.map((s) => (s.id === id ? { ...s, isActive } : s))
                  );
                }}
                onDeleteService={async (id) => {
                  setServices((prev) => prev.filter((s) => s.id !== id));
                }}
              />
            )}

            {activeTab === "qa" && (
              <QaTab
                entries={qaEntries}
                onCreateQa={async (item) => {
                  setQaEntries((prev) => [
                    {
                      id: Date.now(),
                      question: item.question,
                      answer: item.answer,
                      keywords: item.keywords,
                      source: "admin",
                      isActive: true,
                      hitCount: 0,
                    },
                    ...prev,
                  ]);
                }}
                onUpdateQa={async (id, patch) => {
                  setQaEntries((prev) =>
                    prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
                  );
                }}
                onDeleteQa={async (id) => {
                  setQaEntries((prev) => prev.filter((q) => q.id !== id));
                }}
              />
            )}

            {activeTab === "messages" && (
              <MessagesTab
                messages={messages}
                onEditMessage={async (id, newText) => {
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === id
                        ? { ...m, content: newText, isEdited: true }
                        : m
                    )
                  );
                }}
                onDeleteMessage={async (id) => {
                  setMessages((prev) => prev.filter((m) => m.id !== id));
                }}
              />
            )}

            {activeTab === "feedback" && (
              <FeedbackTab
                requests={feedback}
                onChangeStatus={async (id, status) => {
                  setFeedback((prev) =>
                    prev.map((f) => (f.id === id ? { ...f, status } : f))
                  );
                }}
                onDeleteRequest={async (id) => {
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
