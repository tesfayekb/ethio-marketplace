import { Link } from "@tanstack/react-router";

import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

const TABS = [
  {
    id: "overview",
    to: "/admin/safety",
    door: "admin_screening_overview",
    key: "admin.safety.tabs.overview",
  },
  {
    id: "dials",
    to: "/admin/safety/dials",
    door: "admin_screening_dials",
    key: "admin.safety.tabs.dials",
  },
] as const;

/** The area's own navigation: links, not a console's tab control. Policy and Emergency join in turn 3. */
export function SafetyTabs({ active }: { active: "overview" | "dials" }) {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  if (loading) return null;
  const tabs = TABS.filter((tab) => mayCall({ door: tab.door }));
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
