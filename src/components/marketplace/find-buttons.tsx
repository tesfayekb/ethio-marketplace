import { ArrowUpDown, ListFilter } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { FindSort } from "@/features/feed/find-spec";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { FIND_ROW_HEIGHT } from "./feed-fallback";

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
  onCountSlot,
}: {
  testid: string;
  /** How many filters are active; none draws no badge. */
  badge: number;
  sort: FindSort;
  onOpen: (sheet: "filters" | "sort") => void;
  onApproach?: () => void;
  onCountSlot?: (slot: HTMLElement | null) => void;
}) {
  const { t, tv } = useI18n();
  const label = t("prim.table.filters");
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        data-testid={`${testid}-filters`}
        aria-haspopup="dialog"
        className={cn("relative max-md:w-11 max-md:px-0", FIND_ROW_HEIGHT)}
        onPointerEnter={onApproach}
        onFocus={onApproach}
        onClick={() => onOpen("filters")}
      >
        <ListFilter aria-hidden="true" />
        <span className="max-md:sr-only">{label}</span>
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
        className={cn("min-w-0", FIND_ROW_HEIGHT)}
        onPointerEnter={onApproach}
        onFocus={onApproach}
        onClick={() => onOpen("sort")}
      >
        <ArrowUpDown aria-hidden="true" />
        <span className="min-w-0 truncate">
          {tv("find.sort.button", { order: t(SORT_NAME[sort]) })}
        </span>
      </Button>
      {onCountSlot === undefined ? null : <div ref={onCountSlot} className="ms-auto min-w-0" />}
    </div>
  );
}
