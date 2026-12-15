import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";

import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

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
    id: "notices",
    to: "/admin/safety/notices",
    door: "admin_screening_notices",
    key: "admin.safety.tabs.notices",
    purpose: "admin.safety.purpose.notices",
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
] as const;

type SafetyTabId = (typeof TABS)[number]["id"];

/** INC-1603 — the strip's own scroll that brings the open link into view, never the page's. */
function scrollOpenIntoStrip(strip: HTMLElement, link: HTMLElement): void {
  const start = link.offsetLeft - strip.offsetLeft;
  const end = start + link.offsetWidth;
  if (start >= strip.scrollLeft && end <= strip.scrollLeft + strip.clientWidth) return;
  strip.scrollLeft = Math.max(0, start - (strip.clientWidth - link.offsetWidth) / 2);
}

/**
 * The area's own navigation: links, not a console's tab control; one available page draws no tabs.
 * INC-1603: one row at every width that scrolls sideways, the open link in the shared current style.
 * INC-1606: the open page's purpose line above the row, each link's tooltip its page's purpose.
 */
export function SafetyTabs({ active }: { active: SafetyTabId }) {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  const stripRef = useRef<HTMLUListElement>(null);
  const tabs = loading ? [] : TABS.filter((tab) => mayCall({ door: tab.door }));
  const drawn = tabs.length >= 2;
  useEffect(() => {
    const strip = stripRef.current;
    if (!drawn || strip === null) return;
    const link = strip.querySelector<HTMLElement>('[aria-current="page"]');
    if (link !== null) scrollOpenIntoStrip(strip, link);
  }, [active, drawn]);
  const open = TABS.find((tab) => tab.id === active);
  // INC-1606 — the open page's purpose, its own element outside the row: a one-page viewer reads it too.
  const purpose =
    open === undefined ? null : (
      <p data-testid="safety-purpose" className="min-w-0 break-words text-sm text-muted-foreground">
        {t(open.purpose satisfies MessageKey)}
      </p>
    );
  if (!drawn) return purpose;
  return (
    <>
      {purpose}
      <nav
        aria-label={t("admin.safety.tabs.label")}
        data-testid="safety-tabs"
        className="relative min-w-0"
      >
        <ul ref={stripRef} className="flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <li key={tab.id} className="shrink-0">
              <Link
                to={tab.to}
                data-testid={`safety-tab-${tab.id}`}
                aria-current={active === tab.id ? "page" : undefined}
                title={t(tab.purpose satisfies MessageKey)}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium",
                  active === tab.id
                    ? BAND_SEGMENT_CURRENT
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {t(tab.key satisfies MessageKey)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default SafetyTabs;
