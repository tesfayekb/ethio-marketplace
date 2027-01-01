import { createFileRoute } from "@tanstack/react-router";

import { SafetyWordsPage } from "@/features/admin-safety/words-page";
import { staffHead } from "@/lib/staff-head";

/** Lane LWORDS (INC-1630) — Admin › AI and safety › Words, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/words")({
  head: () => staffHead("admin.section.safetyWords.title", "Second-judge words"),
  component: SafetyWordsPage,
});
