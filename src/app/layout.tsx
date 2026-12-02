import type { Metadata } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import Script from "next/script";
import { TelegramMiniAppProvider } from "@/components/TelegramMiniAppProvider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "APEX AUTO — Техцентр полного цикла в Ташкенте",
  description:
    "Компьютерная диагностика, регламентное ТО, ремонт двигателя и ходовой части в Ташкенте. Прозрачные цены в сумах, онлайн-запись и ИИ-ассистент.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--ink)] pt-[var(--tg-safe-top,0px)] pb-[var(--tg-safe-bottom,0px)]">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="afterInteractive"
        />
        <TelegramMiniAppProvider>{children}</TelegramMiniAppProvider>
      </body>
    </html>
  );
}
