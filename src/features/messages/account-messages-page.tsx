import { getRouteApi } from "@tanstack/react-router";

import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useI18n } from "@/i18n";

import { MessagesPage } from "./messages-page";

const route = getRouteApi("/account_/messages");

/** The page's Guide: a row and its unread count, a conversation and its note, Archived; texts under `accountMessages.guide.*`. */
const GUIDE: BlockGuideSpec = { prefix: "accountMessages", next: { to: "/" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "row" },
  { key: "conversation" },
  { key: "archived" },
];

/**
 * LX1 part 1 (INC-1689) — the Account panel's Messages page: the person's conversations as the
 * buyer, and the one the address names (`?c=`).
 */
export function AccountMessagesPage() {
  const { t } = useI18n();
  const { c } = route.useSearch();
  return (
    <MessagesPage
      role="buyer"
      conversation={c ?? null}
      guide={<PageGuide spec={GUIDE} title={t("nav.messages")} parts={GUIDE_PARTS} />}
    />
  );
}

export default AccountMessagesPage;
