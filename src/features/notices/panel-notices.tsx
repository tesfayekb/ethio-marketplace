import { Section } from "@/components/layout/section";
import type { MessageKey } from "@/i18n";

import { NoticeList } from "./notice-list";
import { NoticeSettingsLink } from "./notice-settings-link";
import { NOTICE_EMPTY } from "./notice-words";
import { useMarkSeenOnce } from "./use-mark-seen-once";
import { useNoticePages } from "./use-notice-pages";
import {
  MEMBER_NOTICES_KEY,
  NOTICE_PAGE,
  SELLING_NOTICES_KEY,
  readPanelNotices,
  type MemberNoticePanel,
} from "./notices-service";

/** Each member panel's own key, reader and empty words (the readers are stable: Show more depends on them). */
const PANELS = {
  account: {
    key: MEMBER_NOTICES_KEY,
    read: (before: string | null) => readPanelNotices("account", NOTICE_PAGE, before),
    empty: NOTICE_EMPTY.account,
  },
  selling: {
    key: SELLING_NOTICES_KEY,
    read: (before: string | null) => readPanelNotices("selling", NOTICE_PAGE, before),
    empty: NOTICE_EMPTY.selling,
  },
} as const satisfies Record<MemberNoticePanel, { key: unknown; read: unknown; empty: MessageKey }>;

/**
 * Stage 3 (LS3A, DEC-659, DEC-664) — ONE MEMBER PANEL'S NOTICES, for the Account page and the Seller
 * page: the panel's own notices newest first, Show more while the door names a next id, that panel
 * alone marked seen once after the first read that succeeds (never on a failed read, never again on
 * Show more), and under the list, in every state of it, the link to the panel's notice settings
 * (LS3B, INC-1658: the settings sit in the panel's Settings page). A failed mark changes nothing on
 * the page: the rows are already drawn.
 */
export function PanelNotices({ panel }: { panel: MemberNoticePanel }) {
  const { key, read, empty } = PANELS[panel];
  const list = useNoticePages(key, read);
  useMarkSeenOnce(panel, list.read);
  return (
    <>
      <Section testid="panel-notices" className="mt-4">
        <NoticeList
          items={list.items}
          next={list.next}
          loading={list.loading}
          error={list.error}
          onRetry={list.onRetry}
          onMore={list.onMore}
          moreLoading={list.moreLoading}
          moreError={list.moreError}
          empty={empty}
        />
      </Section>
      <NoticeSettingsLink panel={panel} />
    </>
  );
}

export default PanelNotices;
