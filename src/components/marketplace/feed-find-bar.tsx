import { Suspense, useCallback, useEffect, useState } from "react";

import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import { CompareOnListPlace } from "@/features/compare/compare-place";
import { activeCount, holdsFind, narrows } from "@/features/feed/find-address";
import { findQuery } from "@/features/feed/find-spec";
import { useStringsLayers, type StringsLayer } from "@/i18n";
import { resilientLazy } from "@/lib/resilient-lazy";

import { FeedFallback } from "./feed-fallback";
import type { FeedFindProps } from "./feed-find";
import { FindButtons } from "./find-buttons";
import type { FindSheet } from "./find-parts";

const MEMBER: readonly StringsLayer[] = ["member"];
const NO_LAYER: readonly StringsLayer[] = [];

/** The on-demand part's place while it downloads and when it cannot: the rows it will draw. */
function FindRestBox({ address, place }: Pick<FeedFindProps, "address" | "place">) {
  const { find } = address;
  return (
    <FeedFallback
      part="find"
      chips={narrows(find) || (find.here && place !== null)}
      area={place !== null && findQuery(find) !== ""}
    />
  );
}

// Everything of the bar but its two buttons, in one part: the chips, the results line, the area
// line, every state of a find's list, the two sheets and the three reads (feed-find.tsx).
const FindRest = resilientLazy<FeedFindProps>(
  () => import("./feed-find").then((module) => module.FeedFind),
  "find bar",
  FindRestBox,
);

/**
 * L5A2 (ruling 3) — THE FIND BAR ON A LIST PAGE, FIRST PAINT FIRST: the two buttons
 * (find-buttons.tsx), their badge and order from the address alone (find-address.ts). Nothing
 * else of the bar rides in a plain list's first download.
 *
 * THE REST arrives on demand, in one part behind the member layer's gate (DEC-718: a layer is
 * code, loaded for a visitor who is not signed in too): when the address holds a find name, or at
 * the first pointer or focus on either button. Once met it stays for the page's life. While the
 * layer or the part downloads, its place holds the rows it will draw (FeedFallback); the gate is
 * mounted only once the layer has answered, so its own waiting line never stands in the page's
 * flow. A press before the part is in is kept: the sheet opens as it arrives.
 */
export function FeedFindBar({
  address,
  categoryId,
  placeId,
  place,
  failure,
  isLoading,
  noneHere,
  searched,
  foundIn,
}: Omit<FeedFindProps, "sheet" | "onSheet" | "countSlot" | "toolsSlot" | "approached">) {
  const { find } = address;
  const [sheet, setSheet] = useState<FindSheet>(null);
  const [approached, setApproached] = useState(false);
  const approach = useCallback(() => setApproached(true), []);
  // The part is met by an approach or by an address that holds a find name, and then stays.
  const holds = holdsFind(address);
  const [met, setMet] = useState(holds);
  useEffect(() => {
    if (holds || approached) setMet(true);
  }, [holds, approached]);
  const wanted = met || holds || approached;
  const layer = useStringsLayers(wanted ? MEMBER : NO_LAYER);
  // The results line's place beside the buttons: the on-demand part draws into it.
  const [countSlot, setCountSlot] = useState<HTMLElement | null>(null);
  const [toolsSlot, setToolsSlot] = useState<HTMLElement | null>(null);
  const open = (which: Exclude<FindSheet, null>) => {
    approach();
    setSheet(which);
  };
  // L5K — a category's list and a search's offer Compare, for the categories of their ads. It stays
  // while such a list reads its ads anew, so a filter or an order never ends the choosing.
  const compares = categoryId !== null || find.q !== undefined;
  const rest: FeedFindProps = {
    address,
    categoryId,
    placeId,
    place,
    failure,
    isLoading,
    noneHere,
    searched,
    foundIn,
    sheet,
    onSheet: setSheet,
    countSlot,
    toolsSlot,
    approached,
  };
  return (
    <div data-testid="feed-find" className="mt-3 min-w-0">
      <div data-testid="find" className="min-w-0">
        <FindButtons
          testid="find"
          badge={activeCount(find, place !== null)}
          sort={find.sort}
          onOpen={open}
          onApproach={approach}
          onCountSlot={setCountSlot}
          onToolsSlot={setToolsSlot}
          short={find.q !== undefined}
          more={
            compares ? <CompareOnListPlace key={categoryId ?? ""} categories={foundIn} /> : null
          }
        />
        {!wanted ? null : layer.state === "loading" ? (
          <FindRestBox address={address} place={place} />
        ) : (
          <StringsLayerGate layers={["member"]}>
            <Suspense fallback={<FindRestBox address={address} place={place} />}>
              <FindRest {...rest} />
            </Suspense>
          </StringsLayerGate>
        )}
      </div>
    </div>
  );
}
