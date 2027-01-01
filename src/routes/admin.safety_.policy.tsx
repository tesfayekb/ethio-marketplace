import { createFileRoute } from "@tanstack/react-router";

import { SafetyPolicyPage } from "@/features/admin-safety/policy-page";
import { staffHead } from "@/lib/staff-head";

/** Stage 2 screens, part A — Admin › AI and safety › Policy, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/policy")({
  head: () => staffHead("admin.safety.policy.title", "Policy"),
  component: SafetyPolicyPage,
});
