"use client";

import { useState } from "react";
import Link from "next/link";
import { Gamepad2, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";

interface HeaderProps {
  brandName: string;
  phone: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги" },
  { href: "#about", label: "О техцентре" },
  { href: "#process", label: "Этапы" },
  { href: "#testimonials", label: "Отзывы" },
  { href: "#contacts", label: "Запись" },
];

export function Header({ brandName, phone }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-bold tracking-tight text-[var(--ink)]"
        >
          <motion.span
            whileHover={{ rotate: -6, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] font-mono text-xs font-bold text-[#ffffff]"
          >
            AX
          </motion.span>
          <span className="text-base uppercase tracking-wider">{brandName}</span>
        </Link>

        <nav
          aria-label="Основная навигация"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onMouseEnter={() => setHoveredHref(item.href)}
              className="relative shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-medium text-[var(--ink-muted)] transition-colors duration-200 hover:text-[var(--ink)]"
            >
              {hoveredHref === item.href && (
                <motion.span
                  layoutId="headerNavHover"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-md bg-[var(--surface-muted)]"
                />
              )}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] xl:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>{phone}</span>
          </a>

          <motion.div whileHover={{ y: -1, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/game"
              data-testid="header-game-button"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent)] px-3.5 py-1.5 font-mono text-xs font-bold tracking-wider text-[#ffffff] shadow-[0_0_18px_rgba(232,93,42,0.35)] transition-colors duration-200 hover:bg-[var(--accent-strong)]"
            >
              <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
              <span>ИГРА</span>
              <span className="rounded bg-[#000000]/25 px-1.5 py-0.5 text-[10px] font-bold">
                -15%
              </span>
            </Link>
          </motion.div>

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/admin"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-[var(--ink)] transition-colors duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span>ADMIN</span>
            </Link>
          </motion.div>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Link
            href="/game"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-[var(--accent)] px-3 font-mono text-xs font-bold tracking-wider text-[#ffffff] shadow-[0_0_14px_rgba(232,93,42,0.3)]"
          >
            <Gamepad2 className="h-4 w-4 shrink-0" />
            <span>ИГРА -15%</span>
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="h-[2px] w-full origin-left bg-[var(--accent)]"
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] lg:hidden"
          >
            <div className="flex flex-col gap-1.5 px-4 py-4">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                >
                  {item.label}
                </motion.a>
              ))}
              <div className="mt-2 flex flex-col gap-2.5 border-t border-[var(--border)] pt-3">
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2 whitespace-nowrap px-3 py-1.5 font-mono text-sm text-[var(--ink)]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{phone}</span>
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2.5 font-mono text-sm font-semibold tracking-wider text-[#ffffff]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>ADMIN</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
