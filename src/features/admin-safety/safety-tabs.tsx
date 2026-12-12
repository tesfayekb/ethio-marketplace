import { Link } from "@tanstack/react-router";

import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

export const TABS = [
  {
    id: "overview",
    to: "/admin/safety",
    door: "admin_screening_overview",
    key: "admin.safety.tabs.overview",
  },
  {
    id: "features",
    to: "/admin/ai",
    door: "admin_ai_features",
    key: "admin.safety.tabs.features",
  },
  {
    id: "exceptions",
    to: "/admin/safety/exceptions",
    door: "admin_screening_exceptions",
    key: "admin.safety.tabs.exceptions",
  },
  {
    id: "log",
    to: "/admin/safety/log",
    door: "admin_screening_log",
    key: "admin.safety.tabs.log",
  },
  {
    id: "readings",
    to: "/admin/safety/readings",
    door: "admin_screening_readings",
    key: "admin.safety.tabs.readings",
  },
  {
    id: "notices",
    to: "/admin/safety/notices",
    door: "admin_screening_notices",
    key: "admin.safety.tabs.notices",
  },
  {
    id: "dials",
    to: "/admin/safety/dials",
    door: "admin_screening_dials",
    key: "admin.safety.tabs.dials",
  },
  {
    id: "policy",
    to: "/admin/safety/policy",
    door: "admin_screening_policy",
    key: "admin.safety.tabs.policy",
  },
  {
    id: "languages",
    to: "/admin/safety/languages",
    door: "admin_screening_tests",
    key: "admin.safety.tabs.languages",
  },
  {
    id: "quality",
    to: "/admin/safety/quality",
    door: "admin_screening_tests",
    key: "admin.safety.tabs.quality",
  },
  {
    id: "stop",
    to: "/admin/safety-stop",
    door: "admin_stop_screening",
    key: "admin.safety.tabs.stop",
  },
] as const;

type SafetyTabId = (typeof TABS)[number]["id"];

/** The area's own navigation: links, not a console's tab control; one available page draws no tabs. */
export function SafetyTabs({ active }: { active: SafetyTabId }) {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  if (loading) return null;
  const tabs = TABS.filter((tab) => mayCall({ door: tab.door }));
  if (tabs.length < 2) return null;
  return (
    <nav aria-label={t("admin.safety.tabs.label")} data-testid="safety-tabs">
      <ul className="flex min-w-0 flex-wrap gap-2">
        {tabs.map((tab) => (
          <li key={tab.id}>
            <Link
              to={tab.to}
              data-testid={`safety-tab-${tab.id}`}
              aria-current={active === tab.id ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium",
                active === tab.id
                  ? "bg-sidebar-accent text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {t(tab.key satisfies MessageKey)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default SafetyTabs;
