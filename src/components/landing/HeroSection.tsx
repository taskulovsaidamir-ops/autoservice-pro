"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, CheckCircle2, Clock, MessageSquareText, Wrench } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { Magnetic } from "@/components/motion/Magnetic";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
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

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-enter]", {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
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
      <motion.div
        style={{ y: videoY }}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-10 inset-x-0"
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
          className="h-full w-full object-cover opacity-75"
        >
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg)]/90 via-[var(--bg)]/65 to-[var(--bg)]/50"
      />

      <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <div
            data-hero-enter
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent)]" />
            </span>
            <span>{hero.badge}</span>
          </div>

          <div data-hero-enter>
            <AnimatedWords
              as="h1"
              text={hero.title}
              className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[var(--ink)] sm:text-5xl lg:text-[54px]"
            />
          </div>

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
            <Magnetic>
              <motion.a
                href="#contacts"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-md bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-[#ffffff] transition-colors duration-200 hover:bg-[var(--accent-hover)]"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </motion.a>
            </Magnetic>
            <Magnetic>
              <motion.a
                href="#services"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)]/90 px-6 py-3.5 text-sm font-semibold text-[var(--ink)] backdrop-blur-md transition-colors duration-200 hover:border-[var(--accent)]"
              >
                <span>{hero.secondaryCta}</span>
              </motion.a>
            </Magnetic>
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
          <SpotlightCard
            tiltStrength={5}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/92 p-6 backdrop-blur-xl sm:p-7"
          >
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
              <span className="rounded bg-[var(--surface-muted)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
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

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedService.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4"
                  >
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
                  </motion.div>
                </AnimatePresence>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectServiceForBooking(selectedService.title)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[#ffffff] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <span>Записаться</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      onAskAssistant(
                        `Сколько стоит "${selectedService.title}" и когда можно приехать?`
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
                  >
                    <MessageSquareText className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span>Спросить ИИ</span>
                  </motion.button>
                </div>
              </div>
            )}
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
