import { ArrowUpDown, ListFilter } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { FindSort } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { FIND_ROW_HEIGHT } from "./feed-fallback";

/** L5M — on a phone a button's word stands under its icon, as the row's other tools' do (find-tool.tsx). */
const UNDER =
  "max-md:min-w-11 max-md:flex-col max-md:gap-0.5 max-md:px-1.5 max-md:text-[0.6875rem] max-md:leading-none";

const SORT_NAME = {
  best: "find.sort.best",
  new: "find.sort.new",
  price_asc: "find.sort.priceAsc",
  price_desc: "find.sort.priceDesc",
} as const satisfies Record<FindSort, string>;

/**
 * L5A2 (ruling 3) — THE FIND BAR'S TWO BUTTONS, all of the bar a plain list's first paint draws:
 * the Filters button with its badge and the Sort button naming the current order. Their words are
 * the base layer's; this module imports nothing of the bar's on-demand part. It holds nothing:
 * the badge's number, the order, what a press opens and what an approach (the first pointer or
 * focus on either button) starts are the caller's. After the buttons the row keeps a place for
 * the results line, which the caller's on-demand part draws into (`onCountSlot`).
 */
export function FindButtons({
  testid,
  badge,
  sort,
  onOpen,
  onApproach,
  onToolsSlot,
  onCountSlot,
  more,
  short = false,
}: {
  testid: string;
  /** How many filters are active; none draws no badge. */
  badge: number;
  sort: FindSort;
  onOpen: (sheet: "filters" | "sort") => void;
  onApproach?: () => void;
  onCountSlot?: (slot: HTMLElement | null) => void;
  /** L5K — where the on-demand part draws its own tools, in this one row. */
  onToolsSlot?: (slot: HTMLElement | null) => void;
  /** L5K — a control of the caller's own after the two (Compare). */
  more?: ReactNode;
  /** L5K — a search's row holds more: on a phone its order button says Sort alone, and the order to a screen reader. */
  short?: boolean;
}) {
  const { t, tv } = useI18n();
  const label = t("prim.table.filters");
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5 md:gap-2">
      <Button
        type="button"
        variant="outline"
        data-testid={`${testid}-filters`}
        aria-haspopup="dialog"
        className={cn("relative", UNDER, FIND_ROW_HEIGHT)}
        onPointerEnter={onApproach}
        onFocus={onApproach}
        onClick={() => onOpen("filters")}
      >
        <ListFilter aria-hidden="true" />
        <span>{label}</span>
        {badge > 0 ? (
          <span
            data-testid={`${testid}-filters-count`}
            className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground max-md:absolute max-md:-end-1.5 max-md:-top-1.5 max-md:ring-2 max-md:ring-card"
          >
            {badge}
          </span>
        ) : null}
      </Button>
      <Button
        type="button"
        variant="outline"
        data-testid={`${testid}-sort`}
        aria-haspopup="dialog"
        className={cn("min-w-0", short && UNDER, FIND_ROW_HEIGHT)}
        onPointerEnter={onApproach}
        onFocus={onApproach}
        onClick={() => onOpen("sort")}
      >
        <ArrowUpDown aria-hidden="true" />
        <span className={cn("min-w-0 truncate", short && "max-md:sr-only")}>
          {tv("find.sort.button", { order: t(SORT_NAME[sort]) })}
        </span>
        {short ? (
          <span aria-hidden="true" className="md:hidden">
            {t("find.sort.short")}
          </span>
        ) : null}
      </Button>
      {more}
      {onToolsSlot === undefined ? null : <div ref={onToolsSlot} className="contents" />}
      {onCountSlot === undefined ? null : <div ref={onCountSlot} className="ms-auto min-w-0" />}
    </div>
  );
}
