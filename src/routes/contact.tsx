import { createFileRoute } from "@tanstack/react-router";

import { ContactPage } from "@/features/contact/contact-page";
import { contactSearch } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";
import { siteHref } from "@/lib/safe-href";

/** lovable-lx2 part 2b — Contact, public and indexed: the common questions and "Write to us". */
export const Route = createFileRoute("/contact")({
  // What the link asks about (`?about=`): shape alone, in the entry (src/lib/contact-search.ts).
  validateSearch: contactSearch,
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  head: ({ matches }) => {
    const root = matches[0]?.loaderData as { origin?: string } | undefined;
    const url = root?.origin ? siteHref(root.origin, "/contact") : null;
    return {
      meta: [
        ...pageHead(
          "head.contact.title",
          "head.contact.description",
          null,
          null,
          "Contact · ethio.com",
          "Common questions, and how to write to ethio.com.",
        ).meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(url ? [{ property: "og:url", content: url }] : []),
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
    };
  },
  component: ContactRoute,
});

function ContactRoute() {
  const { about } = Route.useSearch();
  return <ContactPage about={about} />;
}
