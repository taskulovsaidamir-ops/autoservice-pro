import type { Metadata } from "next";
import { GamePageClient } from "@/components/game/GamePageClient";
import { UZ_SITE_CONTENT } from "@/lib/default-data";

export const metadata: Metadata = {
  title: "Мини-игра Perfect Shift — скидка до 15% | APEX AUTO",
  description:
    "Переключи 3 передачи в идеальной зоне тахометра и получи скидку до 15% на обслуживание автомобиля в APEX AUTO.",
};

export default function GamePage() {
  return <GamePageClient brandName={UZ_SITE_CONTENT.contacts.brandName} />;
}
