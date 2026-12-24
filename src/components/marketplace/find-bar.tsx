import { Suspense, useState } from "react";

import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import {
  tableFilterChips,
  type FilterChipWords,
  type TableFilter,
  type TableSwitchFilter,
} from "@/components/shell/table-filters";
import type { FindCount, FindSort } from "@/features/feed/find-spec";
import { resilientLazy } from "@/lib/resilient-lazy";

import { FeedFallback } from "./feed-fallback";
import { FindButtons } from "./find-buttons";
import type { FindParts as FindPartsPart, FindSheet } from "./find-parts";

/** The parts' place while they download and when they cannot: the chips' row. */
function PartsBox() {
  return <FeedFallback part="find" chips />;
}

const FindParts = resilientLazy<Parameters<typeof FindPartsPart>[0]>(
  () => import("./find-parts").then((module) => module.FindParts),
  "find bar parts",
  PartsBox,
);

/** The badge counts the chips, whatever they say: the count needs no words. */
const NO_WORDS: FilterChipWords = { range: () => "", price: () => "" };

/**
 * L5A1 — THE FIND BAR, WHOLE, over filters a page holds itself: the two buttons
 * (find-buttons.tsx), then the results line, the chips and the two sheets (find-parts.tsx),
 * which arrive inside the member layer's gate, whose words they are. It holds nothing but which
 * sheet is open: the filters, the sort, the count and every handler are the page's.
 *
 * A list page does not draw this one: its bar reads the address and loads its parts on demand
 * (feed-find-bar.tsx, L5A2 ruling 3). Both draw the same buttons and the same parts.
 */
export function FindBar({
  testid,
  rows,
  price,
  photos,
  sort,
  onSort,
  count,
  onRetryCount,
  onDraft,
  onShow,
  place,
}: {
  testid: string;
  rows: readonly TableFilter[];
  price?: Extract<TableFilter, { kind: "price" }>;
  photos: TableSwitchFilter;
  sort: FindSort;
  onSort: (sort: FindSort) => void;
  count: FindCount;
  onRetryCount: () => void;
  onDraft?: (values: FilterDraftValues) => void;
  onShow: (values: FilterDraftValues) => void;
  /** The place the list covers, named in the results line; absent or null: the line names none. */
  place?: string | null;
}) {
  const [sheet, setSheet] = useState<FindSheet>(null);
  const [countSlot, setCountSlot] = useState<HTMLElement | null>(null);
  const filters = [...rows, ...(price === undefined ? [] : [price]), photos];
  return (
    <div data-testid={testid} className="min-w-0">
      <FindButtons
        testid={testid}
        badge={tableFilterChips(filters, NO_WORDS).length}
        sort={sort}
        onOpen={setSheet}
        onCountSlot={setCountSlot}
      />
      <StringsLayerGate layers={["member"]}>
        <Suspense fallback={<PartsBox />}>
          <FindParts
            testid={testid}
            rows={rows}
            {...(price === undefined ? {} : { price })}
            photos={photos}
            sort={sort}
            onSort={onSort}
            count={count}
            onRetryCount={onRetryCount}
            {...(onDraft === undefined ? {} : { onDraft })}
            onShow={onShow}
            {...(place === undefined ? {} : { place })}
            sheet={sheet}
            onSheet={setSheet}
            countSlot={countSlot}
          />
        </Suspense>
      </StringsLayerGate>
    </div>
  );
}
