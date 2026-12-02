"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
          duration: 1.3,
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

      gsap.from("[data-about-card]", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-about-grid]",
          start: "top 85%",
          once: true,
        },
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
          {stats.items.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-5"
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
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              {about.eyebrow}
            </p>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-4xl">
              {about.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--ink-muted)]">
              {about.description}
            </p>
          </div>

          <div
            data-about-grid
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7"
          >
            {about.features.map((feature, index) => (
              <div
                key={feature.title}
                data-about-card
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-6 transition-transform duration-200 hover:-translate-y-0.5"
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
