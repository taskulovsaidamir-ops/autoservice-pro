"use client";

import { useState } from "react";
import { AiAssistantWidget } from "@/components/AiAssistantWidget";
import { BrandsMarquee } from "@/components/landing/BrandsMarquee";
import {
  ContactsFeedbackSection,
  type FeedbackSubmitPayload,
} from "@/components/landing/ContactsFeedbackSection";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import {
  PerfectShiftGameSection,
  type WonPromo,
} from "@/components/landing/PerfectShiftGameSection";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { StatsAndAboutSection } from "@/components/landing/StatsAndAboutSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
import type {
  QaEntryItem,
  ServiceItem,
  SiteContentBundle,
} from "@/lib/default-data";

interface LandingClientProps {
  initialContent: SiteContentBundle;
  initialServices: ServiceItem[];
  initialQa: QaEntryItem[];
  initialPromo?: WonPromo | null;
}

export function LandingClient({
  initialContent,
  initialServices,
  initialQa,
  initialPromo = null,
}: LandingClientProps) {
  const [selectedServiceTitle, setSelectedServiceTitle] = useState(
    initialServices[0]?.title ?? ""
  );
  const [appliedPromo, setAppliedPromo] = useState<WonPromo | null>(
    initialPromo
  );
  const [assistantQuickPrompt, setAssistantQuickPrompt] = useState<{
    id: number;
    text: string;
  } | null>(null);

  const handleSelectServiceForBooking = (title: string) => {
    setSelectedServiceTitle(title);
    const contactsEl = document.getElementById("contacts");
    contactsEl?.scrollIntoView({ behavior: "smooth" });
  };

  const handleApplyDiscount = (promo: WonPromo) => {
    setAppliedPromo(promo);
    const contactsEl = document.getElementById("contacts");
    contactsEl?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAskAssistant = (prompt: string) => {
    setAssistantQuickPrompt({ id: Date.now(), text: prompt });
  };

  const handleSubmitFeedback = async (payload: FeedbackSubmitPayload) => {
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Не удалось отправить заявку");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <CursorSpotlight />

      <Header
        brandName={initialContent.contacts.brandName}
        phone={initialContent.contacts.phone}
      />

      <main className="flex-1">
        <HeroSection
          hero={initialContent.hero}
          services={initialServices}
          onSelectServiceForBooking={handleSelectServiceForBooking}
          onAskAssistant={handleAskAssistant}
        />

        <BrandsMarquee />

        <StatsAndAboutSection
          stats={initialContent.stats}
          about={initialContent.about}
        />

        <ServicesSection
          services={initialServices}
          onSelectServiceForBooking={handleSelectServiceForBooking}
        />

        <PerfectShiftGameSection onApplyDiscount={handleApplyDiscount} />

        <ProcessSection process={initialContent.process} />

        <TestimonialsSection testimonials={initialContent.testimonials} />

        <ContactsFeedbackSection
          contacts={initialContent.contacts}
          services={initialServices}
          selectedService={selectedServiceTitle}
          onChangeService={setSelectedServiceTitle}
          appliedPromo={appliedPromo}
          onSubmitFeedback={handleSubmitFeedback}
        />
      </main>

      <Footer contacts={initialContent.contacts} />

      <AiAssistantWidget
        initialQa={initialQa}
        externalPrompt={assistantQuickPrompt}
      />
    </div>
  );
}
