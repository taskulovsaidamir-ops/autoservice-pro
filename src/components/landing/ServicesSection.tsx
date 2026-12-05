"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Clock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectServiceForBooking: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  onSelectServiceForBooking,
}: ServicesSectionProps) {
  const activeServices = useMemo(
    () =>
      services
        .filter((item) => item.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [services]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(activeServices.map((s) => s.category)));
    return ["Все услуги", ...unique];
  }, [activeServices]);

  const [activeCategory, setActiveCategory] = useState("Все услуги");

  const filtered = useMemo(() => {
    if (activeCategory === "Все услуги") return activeServices;
    return activeServices.filter((s) => s.category === activeCategory);
  }, [activeServices, activeCategory]);

  return (
    <section
      id="services"
      className="border-b border-[var(--border)] bg-[var(--bg)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              Прайс-лист UZS
            </p>
            <AnimatedWords
              as="h2"
              text="Услуги и фиксированные цены в сумах"
              className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
            />
          </div>
          <p className="max-w-md text-sm text-[var(--ink-muted)]">
            Окончательная смета согласовывается до начала ремонта. Работаем с
            оригинальными запчастями и проверенными OEM-аналогами.
          </p>
        </motion.div>

        <div
          role="tablist"
          aria-label="Фильтр услуг по категориям"
          className="mt-8 flex flex-wrap gap-2"
        >
          {categories.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`relative rounded-md border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isSelected
                    ? "border-[var(--accent)] text-[#ffffff]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="serviceCategoryPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-0 rounded-md bg-[var(--accent)]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((service, idx) => (
              <motion.article
                key={service.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.3,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard
                  tiltStrength={5}
                  className="group flex h-full flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--accent)]/60"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                          {service.category}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--ink-muted)]">
                          <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                          {service.duration}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold leading-snug text-[var(--ink)]">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
                      <div>
                        <span className="block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                          Стоимость
                        </span>
                        <span className="font-mono text-lg font-bold text-[var(--ink)]">
                          от {formatUzs(service.priceFrom)}
                        </span>
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onSelectServiceForBooking(service.title)}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#ffffff]"
                      >
                        <span>Записаться</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </motion.button>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
