"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { AnimatedWords } from "@/components/motion/AnimatedWords";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import type { ProcessContent } from "@/db/schema";

interface ProcessSectionProps {
  process: ProcessContent;
}

export function ProcessSection({ process }: ProcessSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 60%"],
  });
  const lineScaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="process"
      ref={sectionRef}
      className="border-b border-[var(--border-dark)] bg-[var(--surface-dark)] py-16 text-[var(--ink-on-dark)] sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            {process.eyebrow}
          </p>
          <AnimatedWords
            as="h2"
            text={process.title}
            className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl"
          />
        </div>

        <div data-process-grid className="relative mt-12">
          <div className="relative mb-8 hidden h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-dark)] lg:block">
            <motion.div
              style={{ scaleX: lineScaleX }}
              className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-hover)] to-[var(--accent)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step, idx) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.48,
                  delay: idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard
                  tiltStrength={5}
                  className="h-full rounded-xl border border-[var(--border-dark)] bg-[var(--surface-dark-elevated)] p-6 transition-colors hover:border-[var(--accent)]/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[var(--accent)]">
                      {step.step}
                    </span>
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--ink-on-dark)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-on-dark-muted)]">
                    {step.description}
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
