"use client";

import { motion } from "motion/react";

const ROW_ONE = [
  "CHEVROLET",
  "BYD",
  "KIA",
  "HYUNDAI",
  "TOYOTA",
  "LEXUS",
  "BMW",
  "MERCEDES-BENZ",
  "AUDI",
  "VOLKSWAGEN",
  "CHERY",
  "GEELY",
];

const ROW_TWO = [
  "BOSCH DIAGNOSTICS",
  "3D РАЗВАЛ-СХОЖДЕНИЕ",
  "РЕГЛАМЕНТНОЕ ТО",
  "АКПП / DSG / CVT",
  "ГАРАНТИЯ 24 МЕС",
  "КЕРАМИКА 9H",
  "АВТОЭЛЕКТРИКА",
  "СВОЙ СКЛАД OEM",
];

export function BrandsMarquee() {
  return (
    <section
      aria-label="Обслуживаемые марки и технологии"
      className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--surface-dark)] py-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--surface-dark)] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--surface-dark)] to-transparent sm:w-28"
      />

      <div className="space-y-3">
        <div className="flex overflow-hidden">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{
              duration: 28,
              repeat: Infinity,
              ease: "linear",
            }}
            className="flex shrink-0 items-center gap-4 pr-4"
          >
            {[...ROW_ONE, ...ROW_ONE].map((brand, idx) => (
              <span
                key={`r1-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 font-mono text-xs font-semibold tracking-wider text-[var(--ink-muted)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {brand}
              </span>
            ))}
          </motion.div>
        </div>

        <div className="flex overflow-hidden">
          <motion.div
            animate={{ x: ["-50%", "0%"] }}
            transition={{
              duration: 34,
              repeat: Infinity,
              ease: "linear",
            }}
            className="flex shrink-0 items-center gap-4 pr-4"
          >
            {[...ROW_TWO, ...ROW_TWO].map((item, idx) => (
              <span
                key={`r2-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)]/70 bg-[var(--bg)] px-4 py-1.5 font-mono text-[11px] font-medium tracking-wider text-[var(--ink-muted)]"
              >
                <span className="text-[var(--accent)]">/</span>
                {item}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
