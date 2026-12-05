"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { Magnetic } from "@/components/motion/Magnetic";
import type { WonPromo } from "@/components/landing/PerfectShiftGameSection";
import { useTelegramMiniApp } from "@/components/TelegramMiniAppProvider";
import type { ContactsContent } from "@/db/schema";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

export interface FeedbackSubmitPayload {
  name: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  source: "web" | "telegram_mini_app";
  initData?: string;
  telegramUserId?: string;
  telegramUsername?: string;
}

interface ContactsFeedbackSectionProps {
  contacts: ContactsContent;
  services: ServiceItem[];
  selectedService: string;
  onChangeService: (value: string) => void;
  appliedPromo?: WonPromo | null;
  onSubmitFeedback?: (payload: FeedbackSubmitPayload) => Promise<void>;
}

export function ContactsFeedbackSection({
  contacts,
  services,
  selectedService,
  onChangeService,
  appliedPromo,
  onSubmitFeedback,
}: ContactsFeedbackSectionProps) {
  const { isTelegram, initData, user } = useTelegramMiniApp();
  const activeServices = services.filter((s) => s.isActive);
  const telegramDefaultName = [user?.first_name, user?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();

  const [nameInput, setNameInput] = useState<string | null>(null);
  const name = nameInput ?? telegramDefaultName;
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const serviceTitle = selectedService || activeServices[0]?.title || "";
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Укажите ваше имя (минимум 2 символа).");
      return;
    }

    if (!isValidUzPhone(phone)) {
      setError(
        "Введите корректный номер телефона в формате +998 (XX) XXX-XX-XX."
      );
      return;
    }

    if (message.trim().length < 4) {
      setError("Опишите задачу или удобное время визита.");
      return;
    }

    setSubmitting(true);
    try {
      const promoPrefix = appliedPromo
        ? `[Промокод: ${appliedPromo.code} | Скидка -${appliedPromo.percent}%] `
        : "";
      const payload: FeedbackSubmitPayload = {
        name: name.trim(),
        phone: formatUzPhone(phone),
        carModel: carModel.trim(),
        serviceTitle: serviceTitle.trim(),
        message: `${promoPrefix}${message.trim()}`,
        source: isTelegram ? "telegram_mini_app" : "web",
        initData: isTelegram && initData ? initData : undefined,
        telegramUserId: user?.id ? String(user.id) : undefined,
        telegramUsername: user?.username,
      };

      if (onSubmitFeedback) {
        await onSubmitFeedback(payload);
      }

      setSubmitted(true);
      setNameInput("");
      setPhone("+998 ");
      setCarModel("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось отправить заявку. Попробуйте ещё раз."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contacts"
      className="border-b border-[var(--border)] bg-[var(--bg)] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Контакты и запись
          </p>
          <AnimatedWords
            as="h2"
            text="Приезжайте в техцентр или оставьте заявку онлайн"
            className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
          />
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Заявки с формы поступают менеджеру в админ-панель и дублируются в
            нашего Telegram-бота для мгновенного подтверждения времени.
          </p>

          <dl className="mt-8 space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Адрес в Ташкенте
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                  {contacts.address}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Телефон
                </dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-[var(--ink)]">
                  {contacts.phone}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Режим работы
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                  {contacts.hours}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Почта и Telegram
                </dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-[var(--ink)]">
                  {contacts.email} · {contacts.telegram}
                </dd>
              </div>
            </div>
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-[var(--ink)]">
                Форма обратной связи и записи на сервис
              </h3>
              {isTelegram && (
                <span
                  data-testid="telegram-mini-app-badge"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-soft)] px-3 py-1 text-xs font-semibold text-[var(--success)]"
                >
                  <Send className="h-3 w-3" />
                  Telegram Mini App
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">
              Оставьте номер в формате +998 — перезвоним в течение 10 минут.
            </p>

            {appliedPromo && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-[var(--success)]/40 bg-[var(--success-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--success)]">
                <span>
                  Скидка -{appliedPromo.percent}% применена к вашей заявке
                </span>
                <span className="font-mono">{appliedPromo.code}</span>
              </div>
            )}

            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-lg border border-[var(--success)]/30 bg-[var(--success-soft)] p-4 text-sm text-[var(--success)]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">Заявка принята!</p>
                    <p className="mt-0.5 text-xs">
                      Мы зафиксировали ваше обращение. Мастер свяжется с вами по
                      указанному номеру +998.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-3.5 text-sm font-medium text-[var(--danger)]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Ваше имя *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Например: Сардор"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Телефон (UZ) *
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                    placeholder="+998 (90) 123-45-67"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-mono text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Марка и модель авто
                  </span>
                  <input
                    type="text"
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="Chevrolet Malibu 2 / BYD Song"
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Услуга
                  </span>
                  <select
                    value={serviceTitle}
                    onChange={(e) => onChangeService(e.target.value)}
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  >
                    {activeServices.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title} (от {formatUzs(s.priceFrom)})
                      </option>
                    ))}
                    <option value="Другая услуга / консультация">
                      Другая услуга / консультация
                    </option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Комментарий или вопрос *
                </span>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Опишите симптомы, удобный день и время визита..."
                  className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                />
              </label>

              <Magnetic className="w-full sm:w-auto">
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#ffffff] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting ? "Отправка заявки..." : "Отправить заявку"}
                  </span>
                </motion.button>
              </Magnetic>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
