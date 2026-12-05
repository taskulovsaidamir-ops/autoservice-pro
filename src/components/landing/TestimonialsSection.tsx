"use client";

import { Star } from "lucide-react";
import { motion } from "motion/react";
import type { TestimonialsContent } from "@/db/schema";

interface TestimonialsSectionProps {
  testimonials: TestimonialsContent;
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials"
      className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            {testimonials.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {testimonials.title}
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.items.map((item, idx) => (
            <motion.article
              key={`${item.author}-${idx}`}
              initial={{ opacity: 0, y: 22, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.42,
                delay: idx * 0.09,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
              className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 transition-colors hover:border-[var(--accent)]/60"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-[var(--accent)]"
                  aria-label={`Оценка ${item.rating} из 5`}
                >
                  {Array.from({ length: item.rating }).map((_, starIdx) => (
                    <Star key={starIdx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink)]">
                  «{item.text}»
                </p>
              </div>

              <div className="mt-6 border-t border-[var(--border)] pt-4">
                <p className="text-sm font-bold text-[var(--ink)]">
                  {item.author}
                </p>
                <p className="mt-0.5 font-mono text-xs text-[var(--ink-muted)]">
                  {item.car}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
