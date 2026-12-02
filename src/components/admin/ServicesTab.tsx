"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface ServicesTabProps {
  services: ServiceItem[];
  onCreateService: (
    item: Omit<ServiceItem, "id">
  ) => Promise<void>;
  onToggleService: (id: number, isActive: boolean) => Promise<void>;
  onDeleteService: (id: number) => Promise<void>;
}

export function ServicesTab({
  services,
  onCreateService,
  onToggleService,
  onDeleteService,
}: ServicesTabProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("ТО и диагностика");
  const [priceFrom, setPriceFrom] = useState("250000");
  const [duration, setDuration] = useState("1 час");
  const [description, setDescription] = useState("");

  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    await onCreateService({
      title: title.trim(),
      category: category.trim(),
      description: description.trim(),
      priceFrom: Math.max(0, Number(priceFrom) || 0),
      duration: duration.trim() || "1 час",
      isActive: true,
      sortOrder: services.length + 1,
    });
    setTitle("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
      >
        <h2 className="text-lg font-bold text-[var(--ink)]">
          Добавить услугу (цены в UZS)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Название услуги
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Промывка инжектора"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Категория
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            >
              <option value="ТО и диагностика">ТО и диагностика</option>
              <option value="Двигатель и КПП">Двигатель и КПП</option>
              <option value="Ходовая и тормоза">Ходовая и тормоза</option>
              <option value="Электрика">Электрика</option>
              <option value="Детейлинг">Детейлинг</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Цена от (сум)
            </span>
            <input
              type="number"
              required
              min={0}
              step={10000}
              value={priceFrom}
              onChange={(e) => setPriceFrom(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <label className="block sm:col-span-3">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Описание
            </span>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Кратко о работах и включённых проверках"
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              Время работы
            </span>
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--surface)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>Добавить услугу</span>
        </button>
      </form>

      <div className="space-y-3">
        {services.map((service) => (
          <div
            key={service.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  {service.category}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--accent)]">
                  от {formatUzs(service.priceFrom)}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  · {service.duration}
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-bold text-[var(--ink)]">
                {service.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {service.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  void onToggleService(service.id, !service.isActive)
                }
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                  service.isActive
                    ? "border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--ink-muted)]"
                }`}
              >
                {service.isActive ? "Активна" : "Скрыта"}
              </button>
              <button
                type="button"
                aria-label={`Удалить услугу ${service.title}`}
                onClick={() => void onDeleteService(service.id)}
                className="rounded-md border border-[var(--border)] p-2 text-[var(--ink-muted)] transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
