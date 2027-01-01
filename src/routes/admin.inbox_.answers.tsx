import { createFileRoute } from "@tanstack/react-router";

import { AnswersPage } from "@/features/admin-inbox/answers-page";
import { answersSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/inbox_/answers")({
  validateSearch: answersSearch,
  head: () => staffHead("admin.section.inboxAnswers.title", "Help answers"),
  component: AnswersRoute,
});

function AnswersRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AnswersPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
