import { createFileRoute } from "@tanstack/react-router";

import { ContactConfirmPage } from "@/features/contact/contact-confirm-page";
import { confirmSearch } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";

/**
 * lovable-lx2 part 2b (INC-1734) — the page a confirmation link opens: one button, nothing done on
 * opening, not indexed. lovable-lx6 (item 0): its old address /contact/confirm moves here whole.
 */
export const Route = createFileRoute("/help_/confirm")({
  // The link's token (`?token=`): shape alone, in the entry (src/lib/contact-search.ts).
  validateSearch: confirmSearch,
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  head: () => ({
    meta: [
      ...pageHead(
        "head.contactConfirm.title",
        "head.contactConfirm.description",
        null,
        null,
        "Confirm your e-mail address · ethio.com",
        "Confirm the address ethio.com answers you at.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HelpConfirmRoute,
});

function HelpConfirmRoute() {
  const { token } = Route.useSearch();
  return <ContactConfirmPage token={token} />;
}
