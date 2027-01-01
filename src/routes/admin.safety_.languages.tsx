import { createFileRoute } from "@tanstack/react-router";

import { SafetyLanguagesPage } from "@/features/admin-safety/languages-page";
import { staffHead } from "@/lib/staff-head";

/** Lane LQ — Admin › AI and safety › Models and languages, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/languages")({
  head: () => staffHead("admin.safety.languages.title", "Models and languages"),
  component: SafetyLanguagesPage,
});
