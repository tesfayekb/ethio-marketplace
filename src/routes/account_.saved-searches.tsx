import { createFileRoute } from "@tanstack/react-router";

import { SavedSearchesPage } from "@/features/saved/searches-page";
import { pageHead } from "@/lib/page-head";
import { requireSignedIn } from "@/lib/signed-in-route";

export const Route = createFileRoute("/account_/saved-searches")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/account/saved-searches");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.savedSearches.description",
        "nav.savedSearches",
        null,
        "Saved searches — ethio.com",
        "Your saved searches on ethio.com.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: SavedSearchesPage,
});
