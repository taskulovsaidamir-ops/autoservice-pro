"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import type { ProcessContent } from "@/db/schema";

gsap.registerPlugin(ScrollTrigger);

interface ProcessSectionProps {
  process: ProcessContent;
}

export function ProcessSection({ process }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-process-line]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.0,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "[data-process-grid]",
          start: "top 82%",
          once: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-[var(--border-dark)] bg-[var(--surface-dark)] py-16 text-[var(--ink-on-dark)] sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            {process.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">
            {process.title}
          </h2>
        </motion.div>

        <div data-process-grid className="relative mt-12">
          <div
            data-process-line
            className="mb-8 hidden h-[2px] w-full bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/50 to-[var(--border-dark)] lg:block"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className="rounded-xl border border-[var(--border-dark)] bg-[var(--surface-dark-elevated)] p-6 transition-colors hover:border-[var(--accent)]/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[var(--accent)]">
                    {step.step}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[var(--ink-on-dark)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-on-dark-muted)]">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
