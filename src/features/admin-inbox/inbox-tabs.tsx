import { AreaTabs, type AreaTab } from "@/features/admin/area-tabs";

/**
 * lovable-lx2 part 2a; lovable-lx6 (item 0) — THE PAGES OF HELP AND OF REPORTS, in the shared area
 * row: each link drawn for a person its page's door admits. Help's row holds the help requests, the
 * Help answers and (lovable-lx7) the AI's drafted answers; Reports' row holds the reports, the AI's own decisions, the conversations and (item 7) the records on hold.
 * Each row ends with Notifications, a link to the page that stays where it is (the Admin panel's
 * own notices). The ids, addresses, doors and purposes are the ones the area always had.
 */
const NOTIFICATIONS = {
  id: "notifications",
  to: "/admin/safety/notices",
  door: "admin_screening_notices",
  key: "nav.notifications",
  purpose: "admin.section.safetyNotices.body",
} as const satisfies AreaTab;

export const HELP_TABS = [
  {
    id: "support",
    to: "/admin/inbox",
    door: "admin_cases",
    key: "admin.section.inbox.title",
    purpose: "admin.section.inbox.body",
  },
  {
    id: "answers",
    to: "/admin/inbox/answers",
    door: "admin_desk_answers",
    key: "admin.section.inboxAnswers.title",
    purpose: "admin.section.inboxAnswers.body",
  },
  {
    id: "drafts",
    to: "/admin/inbox/drafts",
    door: "admin_desk_drafts",
    key: "admin.section.inboxDrafts.title",
    purpose: "admin.section.inboxDrafts.body",
  },
  NOTIFICATIONS,
] as const satisfies readonly AreaTab[];

export const REPORTS_TABS = [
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
    id: "holds",
    to: "/admin/inbox/holds",
    door: "admin_holds",
    key: "admin.section.inboxHolds.title",
    purpose: "admin.section.inboxHolds.body",
  },
  NOTIFICATIONS,
] as const satisfies readonly AreaTab[];

export type InboxTabId = (typeof HELP_TABS)[number]["id"] | (typeof REPORTS_TABS)[number]["id"];

/** The row a page stands in: Reports' for its four pages, Help's for every other. */
export function InboxTabs({ active }: { active: InboxTabId }) {
  const reports = REPORTS_TABS.some((tab) => tab.id === active && tab.id !== "notifications");
  return (
    <AreaTabs
      tabs={reports ? REPORTS_TABS : HELP_TABS}
      active={active}
      labelKey={reports ? "admin.inbox.reports.tabs.label" : "admin.inbox.tabs.label"}
      prefix="inbox"
    />
  );
}

export default InboxTabs;
