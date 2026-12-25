import { AreaTabs, type AreaTab } from "@/components/shell/area-tabs";

/**
 * lovable-lx2 part 2a — THE STAFF INBOX'S PAGES, in the shared area row: each link drawn for a
 * person its page's door admits. The last is Notifications, a link to the page that stays where
 * it is (the Admin panel's own notices).
 */
export const INBOX_TABS = [
  {
    id: "support",
    to: "/admin/inbox",
    door: "admin_cases",
    key: "admin.section.inbox.title",
    purpose: "admin.section.inbox.body",
  },
  {
    id: "reports",
    to: "/admin/inbox/reports",
    door: "admin_standing_cases",
    key: "admin.section.inboxReports.title",
    purpose: "admin.section.inboxReports.body",
  },
  {
    id: "decisions",
    to: "/admin/inbox/decisions",
    door: "admin_account_decisions",
    key: "admin.section.inboxDecisions.title",
    purpose: "admin.section.inboxDecisions.body",
  },
  {
    id: "conversations",
    to: "/admin/inbox/conversations",
    door: "admin_conversations",
    key: "admin.section.inboxConversations.title",
    purpose: "admin.section.inboxConversations.body",
  },
  {
    id: "answers",
    to: "/admin/inbox/answers",
    door: "admin_desk_answers",
    key: "admin.section.inboxAnswers.title",
    purpose: "admin.section.inboxAnswers.body",
  },
  {
    id: "notifications",
    to: "/admin/safety/notices",
    door: "admin_screening_notices",
    key: "nav.notifications",
    purpose: "admin.section.safetyNotices.body",
  },
] as const satisfies readonly AreaTab[];

export type InboxTabId = (typeof INBOX_TABS)[number]["id"];

export function InboxTabs({ active }: { active: InboxTabId }) {
  return (
    <AreaTabs tabs={INBOX_TABS} active={active} labelKey="admin.inbox.tabs.label" prefix="inbox" />
  );
}

export default InboxTabs;
