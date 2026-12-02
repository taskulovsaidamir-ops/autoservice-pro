"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, CheckCircle2, Clock, MessageSquareText, Wrench } from "lucide-react";
import type { HeroContent } from "@/db/schema";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface HeroSectionProps {
  hero: HeroContent;
  services: ServiceItem[];
  onSelectServiceForBooking: (serviceTitle: string) => void;
  onAskAssistant: (prompt: string) => void;
}

export function HeroSection({
  hero,
  services,
  onSelectServiceForBooking,
  onAskAssistant,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activeServices = services.filter((s) => s.isActive);
  const [selectedServiceId, setSelectedServiceId] = useState<number>(
    activeServices[0]?.id ?? 1
  );

  const selectedService =
    activeServices.find((s) => s.id === selectedServiceId) ?? activeServices[0];

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-enter]", {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg)] py-14 sm:py-20 lg:py-24"
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero-bg-poster.jpg"
        aria-hidden="true"
        data-testid="hero-bg-video"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg)]/85 via-[var(--bg)]/65 to-[var(--bg)]/55"
      />

      <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <div
            data-hero-enter
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span>{hero.badge}</span>
          </div>

          <h1
            data-hero-enter
            className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[54px]"
          >
            {hero.title}
          </h1>

          <p
            data-hero-enter
            className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg"
          >
            {hero.subtitle}
          </p>

          <div
            data-hero-enter
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#contacts"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[var(--surface)] transition-colors duration-200 hover:-translate-y-0.5 hover:bg-[var(--accent-hover)] active:translate-y-0"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)]"
            >
              <span>{hero.secondaryCta}</span>
            </a>
          </div>

          <ul
            data-hero-enter
            className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-6 sm:grid-cols-3"
          >
            {hero.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-xs font-medium text-[var(--ink-muted)] sm:text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div data-hero-enter className="lg:col-span-5">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-7">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Wrench className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Экспресс-оценка
                  </p>
                  <h2 className="text-base font-bold text-[var(--ink)]">
                    Калькулятор работ в UZS
                  </h2>
                </div>
              </div>
              <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--ink)]">
                UZS
              </span>
            </div>

            {selectedService && (
              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Выберите услугу
                  </span>
                  <select
                    aria-label="Выберите услугу для расчёта"
                    value={selectedService.id}
                    onChange={(e) => setSelectedServiceId(Number(e.target.value))}
                    className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] outline-none transition-colors focus:border-[var(--accent)]"
                  >
                    {activeServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      Ориентировочная цена
                    </span>
                    <span className="font-mono text-2xl font-bold text-[var(--ink)]">
                      от {formatUzs(selectedService.priceFrom)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                      Время: {selectedService.duration}
                    </span>
                    <span>{selectedService.category}</span>
                  </div>
                  <p className="mt-3 border-t border-[var(--border)] pt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {selectedService.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onSelectServiceForBooking(selectedService.title)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--surface-dark)] px-4 py-2.5 text-xs font-semibold text-[var(--ink-on-dark)] transition-colors hover:bg-[var(--accent)]"
                  >
                    <span>Записаться</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAssistant(
                        `Сколько стоит "${selectedService.title}" и когда можно приехать?`
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                  >
                    <MessageSquareText className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Спросить ИИ</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
