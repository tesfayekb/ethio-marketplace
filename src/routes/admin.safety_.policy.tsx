import { createFileRoute } from "@tanstack/react-router";

import { SafetyPolicyPage } from "@/features/admin-safety/policy-page";
import { pageHead } from "@/lib/page-head";

/** Stage 2 screens, part A — Admin › AI and safety › Policy, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/policy")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.safety.policy.title",
        null,
        "Policy — ethio.com Admin",
        "Automatic screening policy codes in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyPolicyPage,
});
