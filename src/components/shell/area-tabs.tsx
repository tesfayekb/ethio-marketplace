import { Link, type LinkProps } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import {
  doorTarget,
  useMayCall,
  type PermissionedDoor,
  type RowResourceDoor,
} from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

/** One page of an area: its address, the door its page reads first, its word and its purpose line. */
export type AreaTab = Readonly<{
  id: string;
  to: NonNullable<LinkProps["to"]>;
  door: PermissionedDoor | RowResourceDoor;
  key: MessageKey;
  purpose: MessageKey;
}>;

/** INC-1603 — the strip's own scroll that brings the open link into view, never the page's. */
function scrollOpenIntoStrip(strip: HTMLElement, link: HTMLElement): void {
  const start = link.offsetLeft - strip.offsetLeft;
  const end = start + link.offsetWidth;
  if (start >= strip.scrollLeft && end <= strip.scrollLeft + strip.clientWidth) return;
  strip.scrollLeft = Math.max(0, start - (strip.clientWidth - link.offsetWidth) / 2);
}

/**
 * lovable-lx2 part 2a (decision E) — AN AREA'S OWN NAVIGATION, one piece for every area of the
 * console (AI and safety, the Inbox): links, not a console's tab control; each link drawn only for
 * a person its page's door admits, and one available page draws no row.
 * INC-1603: one row at every width that scrolls sideways, the open link in the shared current style.
 * INC-1606: the open page's purpose line above the row, each link's tooltip its page's purpose.
 *
 * Test ids, from `prefix`: the purpose `<prefix>-purpose`, the row `<prefix>-tabs`, a link
 * `<prefix>-tab-<id>`.
 */
export function AreaTabs({
  tabs: all,
  active,
  labelKey,
  prefix,
}: {
  tabs: readonly AreaTab[];
  active: string;
  /** The row's accessible name. */
  labelKey: MessageKey;
  prefix: string;
}) {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  const stripRef = useRef<HTMLUListElement>(null);
  const tabs = loading ? [] : all.filter((tab) => mayCall(doorTarget(tab.door)));
  const drawn = tabs.length >= 2;
  useEffect(() => {
    const strip = stripRef.current;
    if (!drawn || strip === null) return;
    const link = strip.querySelector<HTMLElement>('[aria-current="page"]');
    if (link !== null) scrollOpenIntoStrip(strip, link);
  }, [active, drawn]);
  const open = all.find((tab) => tab.id === active);
  // INC-1606 — the open page's purpose, its own element outside the row: a one-page viewer reads it too.
  const purpose =
    open === undefined ? null : (
      <p
        data-testid={`${prefix}-purpose`}
        className="min-w-0 break-words text-sm text-muted-foreground"
      >
        {t(open.purpose)}
      </p>
    );
  if (!drawn) return purpose;
  return (
    <>
      {purpose}
      <nav aria-label={t(labelKey)} data-testid={`${prefix}-tabs`} className="relative min-w-0">
        <ul ref={stripRef} className="flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => (
            <li key={tab.id} className="shrink-0">
              <Link
                to={tab.to}
                data-testid={`${prefix}-tab-${tab.id}`}
                aria-current={active === tab.id ? "page" : undefined}
                title={t(tab.purpose)}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium",
                  active === tab.id
                    ? BAND_SEGMENT_CURRENT
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {t(tab.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default AreaTabs;
