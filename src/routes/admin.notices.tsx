import { createFileRoute } from "@tanstack/react-router";

import { NoticeControlPage } from "@/features/admin-notices/notice-control-page";
import { staffHead } from "@/lib/staff-head";

/**
 * Stage 3 (LS3A, DEC-686) — Admin › System › Notification control. The /admin layout owns
 * the `services:view` gate; each write re-checks `services:manage` and a second factor inside its
 * door (F3).
 */
export const Route = createFileRoute("/admin/notices")({
  head: () => staffHead("admin.section.noticeControl.title", "Notification control"),
  component: NoticeControlPage,
});
