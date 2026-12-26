import { PageTabs, type PageTab } from "@/components/shell/page-tabs";

/** INC-1756 — HELP'S TWO PAGES, for a signed-in person: Get help (Contact) and My requests. */
const HELP_TABS = [
  { id: "help", to: "/contact", key: "contact.tab.help" },
  { id: "requests", to: "/account/requests", key: "nav.requests" },
] as const satisfies readonly PageTab[];

export function HelpTabs({ active }: { active: (typeof HELP_TABS)[number]["id"] }) {
  return <PageTabs tabs={HELP_TABS} active={active} labelKey="nav.help" prefix="help" />;
}

export default HelpTabs;
