"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface HeaderProps {
  brandName: string;
  phone: string;
}

const NAV_LINKS = [
  { href: "#services", label: "Услуги и цены" },
  { href: "#about", label: "О техцентре" },
  { href: "#process", label: "Этапы работы" },
  { href: "#testimonials", label: "Отзывы" },
  { href: "#contacts", label: "Запись" },
];

export function Header({ brandName, phone }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-tight text-[var(--ink)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--surface-dark)] font-mono text-xs font-semibold text-[var(--ink-on-dark)]">
            AX
          </span>
          <span className="text-base uppercase tracking-wider">{brandName}</span>
        </Link>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--ink-muted)] transition-colors duration-200 hover:text-[var(--ink)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            <Phone className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{phone}</span>
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition-colors duration-200 hover:-translate-y-0.5 hover:border-[var(--ink)]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Админка</span>
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface)] md:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-muted)]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[var(--border)] pt-3">
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="flex items-center gap-2 px-3 py-1.5 font-mono text-sm text-[var(--ink)]"
                >
                  <Phone className="h-4 w-4 text-[var(--accent)]" />
                  <span>{phone}</span>
                </a>
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--surface-dark)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-on-dark)]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Перейти в админку</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
