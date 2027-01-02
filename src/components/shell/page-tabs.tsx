import { Link, type LinkProps } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import { MENU_LINK_ACTIVE } from "@/components/shell/menu-current";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

export type PageTab = Readonly<{
  id: string;
  to: NonNullable<LinkProps["to"]>;
  key: MessageKey;
  /** The link's tooltip. */
  purpose?: MessageKey;
}>;

/** INC-1603 — the strip's own scroll that brings the open link into view, never the page's. */
function scrollOpenIntoStrip(strip: HTMLElement, link: HTMLElement): void {
  const start = link.offsetLeft - strip.offsetLeft;
  const end = start + link.offsetWidth;
  if (start >= strip.scrollLeft && end <= strip.scrollLeft + strip.clientWidth) return;
  strip.scrollLeft = Math.max(0, start - (strip.clientWidth - link.offsetWidth) / 2);
}

/**
 * INC-1756 — THE LINK ROW OF PAGES THAT BELONG TOGETHER, one piece for the consoles' areas
 * (AreaTabs) and the account's Help: links, not a tab control, in one row at every width that
 * scrolls sideways, the open one in the shared current style. Fewer than two draw no row.
 *
 * Test ids, from `prefix`: the row `<prefix>-tabs`, a link `<prefix>-tab-<id>`.
 */
export function PageTabs({
  tabs,
  active,
  labelKey,
  prefix,
}: {
  tabs: readonly PageTab[];
  active: string;
  /** The row's accessible name. */
  labelKey: MessageKey;
  prefix: string;
}) {
  const { t } = useI18n();
  const stripRef = useRef<HTMLUListElement>(null);
  const drawn = tabs.length >= 2;
  useEffect(() => {
    const strip = stripRef.current;
    if (!drawn || strip === null) return;
    const link = strip.querySelector<HTMLElement>('[aria-current="page"]');
    if (link !== null) scrollOpenIntoStrip(strip, link);
  }, [active, drawn]);
  if (!drawn) return null;
  return (
    <nav aria-label={t(labelKey)} data-testid={`${prefix}-tabs`} className="relative min-w-0">
      <ul ref={stripRef} className="flex min-w-0 flex-nowrap gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <li key={tab.id} className="shrink-0">
            <Link
              to={tab.to}
              activeOptions={MENU_LINK_ACTIVE}
              data-testid={`${prefix}-tab-${tab.id}`}
              aria-current={active === tab.id ? "page" : undefined}
              title={tab.purpose === undefined ? undefined : t(tab.purpose)}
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
  );
}

export default PageTabs;
