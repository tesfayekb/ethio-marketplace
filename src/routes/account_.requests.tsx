import { createFileRoute } from "@tanstack/react-router";

import { RequestsPage } from "@/features/contact/requests-page";
import { requestsSearch } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";
import { requireSignedIn } from "@/lib/signed-in-route";

/** lovable-lx2 part 2b — My requests, in the Account panel: the person's own requests to the staff. */
export const Route = createFileRoute("/account_/requests")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/account/requests");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.requests.description",
        "nav.requests",
        null,
        "My requests — ethio.com",
        "Your requests to ethio.com, and our answers.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // The request the page opens (`?r=`): shape alone, in the entry (src/lib/contact-search.ts).
  validateSearch: requestsSearch,
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: RequestsRoute,
});

function RequestsRoute() {
  const { r } = Route.useSearch();
  return <RequestsPage request={r ?? null} />;
}
