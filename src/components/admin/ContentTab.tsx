"use client";

import { useState } from "react";
import { Check, Save } from "lucide-react";
import type { SiteContentBundle } from "@/lib/default-data";
import { formatUzPhone } from "@/lib/format";

interface ContentTabProps {
  content: SiteContentBundle;
  onSaveSection: (
    sectionKey: keyof SiteContentBundle,
    data: SiteContentBundle[keyof SiteContentBundle]
  ) => Promise<void>;
}

export function ContentTab({ content, onSaveSection }: ContentTabProps) {
  const [hero, setHero] = useState(content.hero);
  const [about, setAbout] = useState(content.about);
  const [contacts, setContacts] = useState(content.contacts);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const handleSave = async (
    key: keyof SiteContentBundle,
    data: SiteContentBundle[keyof SiteContentBundle]
  ) => {
    await onSaveSection(key, data);
    setSavedKey(key);
    setTimeout(() => setSavedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink)]">
              Первый экран (Hero)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Главный заголовок, подзаголовок и кнопки действия на сайте
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSave("hero", hero)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-dark)] px-4 py-2 text-xs font-semibold text-[var(--ink-on-dark)] transition-colors hover:bg-[var(--accent)]"
          >
            {savedKey === "hero" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Сохранено</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Сохранить Hero</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Бейдж
            </span>
            <input
              type="text"
              value={hero.badge}
              onChange={(e) => setHero({ ...hero, badge: e.target.value })}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Заголовок H1
            </span>
            <input
              type="text"
              value={hero.title}
              onChange={(e) => setHero({ ...hero, title: e.target.value })}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Подзаголовок
            </span>
            <textarea
              rows={3}
              value={hero.subtitle}
              onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Основная кнопка
              </span>
              <input
                type="text"
                value={hero.primaryCta}
                onChange={(e) =>
                  setHero({ ...hero, primaryCta: e.target.value })
                }
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Вторая кнопка
              </span>
              <input
                type="text"
                value={hero.secondaryCta}
                onChange={(e) =>
                  setHero({ ...hero, secondaryCta: e.target.value })
                }
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink)]">
              Секция «О техцентре»
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Описание инженерного подхода
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSave("about", about)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-dark)] px-4 py-2 text-xs font-semibold text-[var(--ink-on-dark)] transition-colors hover:bg-[var(--accent)]"
          >
            {savedKey === "about" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Сохранено</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Сохранить блок</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Заголовок секции
            </span>
            <input
              type="text"
              value={about.title}
              onChange={(e) => setAbout({ ...about, title: e.target.value })}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Описание
            </span>
            <textarea
              rows={3}
              value={about.description}
              onChange={(e) =>
                setAbout({ ...about, description: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[var(--ink)]">
              Контакты (Ташкент, +998)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Отображаются в шапке, футере и секции контактов
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleSave("contacts", contacts)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-dark)] px-4 py-2 text-xs font-semibold text-[var(--ink-on-dark)] transition-colors hover:bg-[var(--accent)]"
          >
            {savedKey === "contacts" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Сохранено</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Сохранить контакты</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Название техцентра
            </span>
            <input
              type="text"
              value={contacts.brandName}
              onChange={(e) =>
                setContacts({ ...contacts, brandName: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Телефон (+998)
            </span>
            <input
              type="tel"
              value={contacts.phone}
              onChange={(e) =>
                setContacts({
                  ...contacts,
                  phone: formatUzPhone(e.target.value),
                })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Адрес
            </span>
            <input
              type="text"
              value={contacts.address}
              onChange={(e) =>
                setContacts({ ...contacts, address: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              График работы
            </span>
            <input
              type="text"
              value={contacts.hours}
              onChange={(e) =>
                setContacts({ ...contacts, hours: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Email
            </span>
            <input
              type="email"
              value={contacts.email}
              onChange={(e) =>
                setContacts({ ...contacts, email: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Telegram
            </span>
            <input
              type="text"
              value={contacts.telegram}
              onChange={(e) =>
                setContacts({ ...contacts, telegram: e.target.value })
              }
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
