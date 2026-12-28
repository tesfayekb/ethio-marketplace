import { createFileRoute, redirect } from "@tanstack/react-router";

import { ContactPage } from "@/features/contact/contact-page";
import { helpSearch, movedAddress } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";
import { safeReturnPath } from "@/lib/return-path";
import { siteHref } from "@/lib/safe-href";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 0); lovable-lx8 — Help, public and indexed: the Help
 * answers, with "Contact us" after them as a link to its own page (/help/contact). Its old address
 * /contact moves here whole (src/routes/contact.tsx).
 */
export const Route = createFileRoute("/help")({
  // What the link asks about (`?about=`), the open topic (`?topic=`) and the one answer a link
  // opens (`?question=`): shape alone, in the entry (src/lib/contact-search.ts).
  validateSearch: helpSearch,
  // lovable-lx8 — a link that says what to write about (`?about=`, in mails already sent) asks for
  // the form: it moves (301) to the form's own page with its whole query and mark.
  beforeLoad: ({ search, location }) => {
    if (search.about === undefined) return;
    throw redirect({
      href: safeReturnPath(movedAddress("/help/contact", location.searchStr, location.hash)),
      statusCode: 301,
    });
  },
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
  const { topic, question } = Route.useSearch();
  return (
    <ContactPage
      {...(topic === undefined ? {} : { topic })}
      {...(question === undefined ? {} : { question })}
    />
  );
}
