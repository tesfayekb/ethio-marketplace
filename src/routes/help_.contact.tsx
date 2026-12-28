import { createFileRoute } from "@tanstack/react-router";

import { ContactStepPage } from "@/features/contact/contact-step-page";
import { helpContactSearch } from "@/lib/contact-search";
import { pageHead } from "@/lib/page-head";

/**
 * lovable-lx8 (DEC-747) — "Contact us", its own step after Help's answers: public, not indexed.
 * Help's buttons open it with what the person did (src/features/contact/contact-address.ts).
 */
export const Route = createFileRoute("/help_/contact")({
  // What it is about, the topic, the answer opened last and the subject: shape alone, in the
  // entry (src/lib/contact-search.ts).
  validateSearch: helpContactSearch,
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  head: () => ({
    meta: [
      ...pageHead(
        "head.helpContact.title",
        "head.helpContact.description",
        null,
        null,
        "Contact us · ethio.com",
        "Contact ethio.com about a question or a problem.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HelpContactRoute,
});

function HelpContactRoute() {
  const { about, topic, question, s } = Route.useSearch();
  return (
    <ContactStepPage
      {...(about === undefined ? {} : { about })}
      {...(topic === undefined ? {} : { topic })}
      {...(question === undefined ? {} : { question })}
      {...(s === undefined ? {} : { s })}
    />
  );
}
