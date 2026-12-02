import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import {
  DEMO_FEEDBACK_REQUESTS,
  UZ_QA_ENTRIES,
  UZ_SERVICES,
  UZ_SITE_CONTENT,
  type ChatMessageItem,
} from "@/lib/default-data";

const DEMO_MESSAGES: ChatMessageItem[] = [
  {
    id: 1,
    sessionId: "demo-session-1",
    role: "user",
    content: "Сколько стоит компьютерная диагностика?",
    source: "user",
    qaEntryId: null,
    isEdited: false,
    createdAt: "2026-12-02T09:00:00.000Z",
  },
  {
    id: 2,
    sessionId: "demo-session-1",
    role: "assistant",
    content:
      "Компьютерная диагностика всех электронных систем стоит от 220 000 сум и занимает около 40 минут.",
    source: "admin_db",
    qaEntryId: 2,
    isEdited: false,
    createdAt: "2026-12-02T09:00:02.000Z",
  },
];

export default function AdminPage() {
  return (
    <AdminDashboardClient
      initialContent={UZ_SITE_CONTENT}
      initialServices={UZ_SERVICES}
      initialQa={UZ_QA_ENTRIES}
      initialMessages={DEMO_MESSAGES}
      initialFeedback={DEMO_FEEDBACK_REQUESTS}
    />
  );
}
