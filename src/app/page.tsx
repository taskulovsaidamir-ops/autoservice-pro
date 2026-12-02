import { LandingClient } from "@/components/landing/LandingClient";
import {
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
} from "@/lib/default-data";

export default function HomePage() {
  return (
    <LandingClient
      initialContent={UZ_SITE_CONTENT}
      initialServices={UZ_SERVICES}
      initialQa={UZ_QA_ENTRIES}
    />
  );
}
