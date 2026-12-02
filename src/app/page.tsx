import { Suspense } from "react";
import { connection } from "next/server";
import { LandingClient } from "@/components/landing/LandingClient";
import {
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
} from "@/lib/default-data";
import { loadPublicSiteData } from "@/lib/site-data";

async function DynamicLanding() {
  await connection();
  const data = await loadPublicSiteData();

  return (
    <LandingClient
      initialContent={data.content}
      initialServices={data.services}
      initialQa={data.qa}
    />
  );
}

export default function HomePage() {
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
      <DynamicLanding />
    </Suspense>
  );
}
