import { AreaTabs, type AreaTab } from "@/features/admin/area-tabs";

export const TABS = [
  {
    id: "overview",
    to: "/admin/safety",
    door: "admin_screening_overview",
    key: "admin.safety.tabs.overview",
    purpose: "admin.safety.purpose.overview",
  },
  {
    id: "features",
    to: "/admin/ai",
    door: "admin_ai_features",
    key: "admin.safety.tabs.features",
    purpose: "admin.safety.purpose.features",
  },
  {
    id: "exceptions",
    to: "/admin/safety/exceptions",
    door: "admin_screening_exceptions",
    key: "admin.safety.tabs.exceptions",
    purpose: "admin.safety.purpose.exceptions",
  },
  {
    id: "log",
    to: "/admin/safety/log",
    door: "admin_screening_log",
    key: "admin.safety.tabs.log",
    purpose: "admin.safety.purpose.log",
  },
  {
    id: "readings",
    to: "/admin/safety/readings",
    door: "admin_screening_readings",
    key: "admin.safety.tabs.readings",
    purpose: "admin.safety.purpose.readings",
  },
  {
    id: "dials",
    to: "/admin/safety/dials",
    door: "admin_screening_dials",
    key: "admin.safety.tabs.dials",
    purpose: "admin.safety.purpose.dials",
  },
  {
    id: "policy",
    to: "/admin/safety/policy",
    door: "admin_screening_policy",
    key: "admin.safety.tabs.policy",
    purpose: "admin.safety.purpose.policy",
  },
  {
    id: "words",
    to: "/admin/safety/words",
    door: "admin_screening_words",
    key: "admin.safety.tabs.words",
    purpose: "admin.safety.purpose.words",
  },
  {
    id: "languages",
    to: "/admin/safety/languages",
    door: "admin_screening_tests",
    key: "admin.safety.tabs.languages",
    purpose: "admin.safety.purpose.languages",
  },
  {
    id: "quality",
    to: "/admin/safety/quality",
    door: "admin_screening_tests",
    key: "admin.safety.tabs.quality",
    purpose: "admin.safety.purpose.quality",
  },
  {
    id: "stop",
    to: "/admin/safety-stop",
    door: "admin_stop_screening",
    key: "admin.safety.tabs.stop",
    purpose: "admin.safety.purpose.stop",
  },
  // lovable-lx6 (item 6) — Our channels, a page of this menu group (SAT-1): its own title and body.
  {
    id: "channels",
    to: "/admin/channels",
    door: "admin_site_channels",
    key: "admin.section.siteChannels.title",
    purpose: "admin.section.siteChannels.body",
  },
] as const satisfies readonly AreaTab[];

type SafetyTabId = (typeof TABS)[number]["id"];

/**
 * The AI and safety area's own navigation: the shared area row (src/components/shell/area-tabs.tsx,
 * lovable-lx2 part 2a) with this area's pages, its ids and its look as before.
 */
export function SafetyTabs({ active }: { active: SafetyTabId }) {
  return (
    <AreaTabs tabs={TABS} active={active} labelKey="admin.safety.tabs.label" prefix="safety" />
  );
}

export default SafetyTabs;
