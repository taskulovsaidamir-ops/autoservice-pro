import { Suspense } from "react";
import { connection } from "next/server";
import { LandingClient } from "@/components/landing/LandingClient";
import {
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
} from "@/lib/default-data";
import { loadPublicSiteData } from "@/lib/site-data";

interface HomePageProps {
  searchParams?: Promise<{
    promo?: string;
    discount?: string;
  }>;
}

async function DynamicLanding({
  searchParams,
}: {
  searchParams?: Promise<{ promo?: string; discount?: string }>;
}) {
  await connection();
  const [data, resolvedParams] = await Promise.all([
    loadPublicSiteData(),
    searchParams ?? Promise.resolve(undefined),
  ]);

  const promoCode = resolvedParams?.promo?.trim();
  const parsedDiscount = Number(resolvedParams?.discount);
  const initialPromo =
    promoCode &&
    Number.isFinite(parsedDiscount) &&
    parsedDiscount > 0 &&
    parsedDiscount <= 15
      ? { code: promoCode, percent: Math.round(parsedDiscount) }
      : null;

  return (
    <LandingClient
      initialContent={data.content}
      initialServices={data.services}
      initialQa={data.qa}
      initialPromo={initialPromo}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <LandingClient
          initialContent={UZ_SITE_CONTENT}
          initialServices={UZ_SERVICES}
          initialQa={UZ_QA_ENTRIES}
        />
      }
    >
      <DynamicLanding searchParams={searchParams} />
    </Suspense>
  );
}
