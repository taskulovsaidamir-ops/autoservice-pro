"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import {
  PerfectShiftGameSection,
  type WonPromo,
} from "@/components/landing/PerfectShiftGameSection";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";

interface GamePageClientProps {
  brandName: string;
}

export function GamePageClient({ brandName }: GamePageClientProps) {
  const router = useRouter();

  const handleApplyDiscount = (promo: WonPromo) => {
    const params = new URLSearchParams({
      promo: promo.code,
      discount: String(promo.percent),
    });
    router.push(`/?${params.toString()}#contacts`);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)]">
      <CursorSpotlight />

      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>На главную</span>
          </Link>

          <Link
            href="/"
            className="hidden shrink-0 items-center gap-2.5 whitespace-nowrap font-bold tracking-tight text-[var(--ink)] sm:flex"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] font-mono text-xs font-bold text-[#ffffff]">
              AX
            </span>
            <span className="text-base uppercase tracking-wider">
              {brandName}
            </span>
          </Link>

          <Link
            href="/admin"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>ADMIN</span>
          </Link>
        </div>
      </motion.header>

      <main className="flex flex-1 flex-col justify-center">
        <PerfectShiftGameSection onApplyDiscount={handleApplyDiscount} />
      </main>
    </div>
  );
}
