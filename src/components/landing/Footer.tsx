import Link from "next/link";
import type { ContactsContent } from "@/db/schema";

interface FooterProps {
  contacts: ContactsContent;
}

export function Footer({ contacts }: FooterProps) {
  return (
    <footer className="bg-[var(--surface-dark)] py-10 text-[var(--ink-on-dark)]">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider">
            {contacts.brandName}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-on-dark-muted)]">
            {contacts.address} · {contacts.hours}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[var(--ink-on-dark-muted)]">
          <span className="font-mono whitespace-nowrap">{contacts.phone}</span>
          <a
            href="#services"
            className="whitespace-nowrap transition-colors hover:text-[var(--ink-on-dark)]"
          >
            Прайс UZS
          </a>
          <a
            href="#contacts"
            className="whitespace-nowrap transition-colors hover:text-[var(--ink-on-dark)]"
          >
            Обратная связь
          </a>
          <Link
            href="/admin"
            className="whitespace-nowrap font-mono font-semibold tracking-wider text-[var(--accent)] hover:underline"
          >
            ADMIN
          </Link>
        </div>
      </div>
    </footer>
  );
}
