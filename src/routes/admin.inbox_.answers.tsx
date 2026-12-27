import { createFileRoute } from "@tanstack/react-router";

import { AnswersPage } from "@/features/admin-inbox/answers-page";
import { answersSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/inbox_/answers")({
  validateSearch: answersSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxAnswers.title",
        null,
        "Help answers — ethio.com Admin",
        "Help answers and topics, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnswersRoute,
});

function AnswersRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AnswersPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
