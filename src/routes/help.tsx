import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/features/contact/contact-page";
import { contactSearch } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";
import { siteHref } from "@/lib/safe-href";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 0) — Help, public and indexed: the Help answers and
 * "Contact us". Its old address /contact moves here whole (src/routes/contact.tsx).
 */
export const Route = createFileRoute("/help")({
  // What the link asks about (`?about=`) and the open topic (`?topic=`): shape alone, in the
  // entry (src/lib/contact-search.ts).
  validateSearch: contactSearch,
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  head: ({ matches }) => {
    const root = matches[0]?.loaderData as { origin?: string } | undefined;
    const url = root?.origin ? siteHref(root.origin, "/help") : null;
    return {
      meta: [
        ...pageHead(
          "head.contact.title",
          "head.contact.description",
          null,
          null,
          "Help · ethio.com",
          "Find Help answers by topic, or contact ethio.com.",
        ).meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(url ? [{ property: "og:url", content: url }] : []),
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
    };
  },
  component: HelpRoute,
});

function HelpRoute() {
  const { about, topic } = Route.useSearch();
  return <ContactPage about={about} topic={topic} />;
}
