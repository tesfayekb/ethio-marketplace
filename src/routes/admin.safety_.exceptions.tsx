import { createFileRoute } from "@tanstack/react-router";

import { SafetyExceptionsPage } from "@/features/admin-safety/exceptions-page";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/safety_/exceptions")({
  head: () => staffHead("admin.section.safetyExceptions.title", "Exceptions"),
  component: SafetyExceptionsPage,
});
