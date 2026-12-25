import { useSearch } from "@tanstack/react-router";

import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useI18n } from "@/i18n";

import { MessagesPage } from "./messages-page";
import { MessagesViews } from "./messages-views";
import { SellerQuestions } from "./seller-questions";

/** The page's Guide: a row and its unread count, a conversation and its note, Archived, Questions; texts under `sellerMessages.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "sellerMessages", next: { to: "/my-listings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "row" },
  { key: "conversation" },
  { key: "archived" },
  { key: "questions" },
];

/**
 * LX1 part 1 (INC-1689) — the Seller panel's Messages page: the person's conversations as the
 * seller, and the one the address names (`?c=`).
 *
 * lovable-lx2 part 1 (DEC-672) — two views under the title: Messages, and Questions
 * (`?view=questions`), the public questions that wait for the seller's answer. A conversation's
 * address opens Messages.
 */
export function SellerMessagesPage() {
  const { t } = useI18n();
  const { c, view } = useSearch({ from: "/my-listings_/messages" });
  const guide = <PageGuide spec={GUIDE} title={t("nav.messages")} parts={GUIDE_PARTS} />;
  if (c === undefined && view === "questions")
    return (
      <PageShell as="main" width="wide" data-testid="seller-messages-page">
        <PageHeader title={t("nav.messages")} guide={guide} />
        <MessagesViews current="questions" />
        <SellerQuestions />
      </PageShell>
    );
  return (
    <MessagesPage
      role="seller"
      conversation={c ?? null}
      guide={guide}
      views={<MessagesViews current="messages" />}
    />
  );
}

export default SellerMessagesPage;
