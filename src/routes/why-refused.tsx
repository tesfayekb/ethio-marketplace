import { createFileRoute } from "@tanstack/react-router";

import { WhyRefusedPage } from "@/features/screening/why-refused-page";
import { pageHead } from "@/lib/page-head";
import { siteHref } from "@/lib/safe-href";

/** Stage 2 part C — the public, signed-out explanation of every rule and fixable reason. */
export const Route = createFileRoute("/why-refused")({
  staticData: { strings: ["member"] },
  head: ({ matches }) => {
    const root = matches[0]?.loaderData as { origin?: string } | undefined;
    const url = root?.origin ? siteHref(root.origin, "/why-refused") : null;
    return {
      meta: [
        ...pageHead("head.whyRefused.title", "head.whyRefused.description").meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(url ? [{ property: "og:url", content: url }] : []),
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
    };
  },
  component: WhyRefusedPage,
});
