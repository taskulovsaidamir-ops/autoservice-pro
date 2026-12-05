"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import type { AboutContent, StatsContent } from "@/db/schema";

gsap.registerPlugin(ScrollTrigger);

interface StatsAndAboutSectionProps {
  stats: StatsContent;
  about: AboutContent;
}

export function StatsAndAboutSection({
  stats,
  about,
}: StatsAndAboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const counters = gsap.utils.toArray<HTMLElement>("[data-stat-value]");
      counters.forEach((el) => {
        const target = Number(el.dataset.target ?? 0);
        const suffix = el.dataset.suffix ?? "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${new Intl.NumberFormat("ru-RU").format(
              Math.round(obj.val)
            )}${suffix}`;
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 border-b border-[var(--border)] pb-12 lg:grid-cols-4 lg:gap-6">
          {stats.items.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -3, borderColor: "var(--accent)" }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5 transition-colors"
            >
              <div
                data-stat-value
                data-target={item.value}
                data-suffix={item.suffix}
                className="font-mono text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl"
              >
                {new Intl.NumberFormat("ru-RU").format(item.value)}
                {item.suffix}
              </div>
              <p className="mt-2 text-xs font-medium text-[var(--ink-muted)] sm:text-sm">
                {item.label}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              {about.eyebrow}
            </p>
            <AnimatedWords
              as="h2"
              text={about.title}
              className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-4xl"
            />
            <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
              {about.description}
            </p>
          </motion.div>

          <div
            data-about-grid
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
          >
            {about.features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard
                  tiltStrength={5}
                  className="h-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6 transition-colors hover:border-[var(--accent)]/60"
                >
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[var(--ink)]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {feature.description}
                  </p>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
