import { useEffect, useState, type ComponentProps } from "react";

import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import { useStringsLayers, type StringsLayer } from "@/i18n";
import { loadOnce, type LoadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";

const ON_LIST = loadOnce(() => import("./compare-on-list"));
const ON_AD = loadOnce(() => import("./compare-on-ad"));

const MEMBER: readonly StringsLayer[] = ["member"];
const NO_LAYER: readonly StringsLayer[] = [];

/** A part's module once the page stands and its words are in; until then, and if either cannot be fetched, none. */
function useAfterPaint<T>(part: LoadOnce<T>): T | null {
  const [loaded, setLoaded] = useState<T | null>(null);
  useEffect(() => {
    let here = true;
    part.load().then(
      (module) => {
        if (here) setLoaded(() => module);
      },
      (error: unknown) => reportOnDemandFailure("compare", error),
    );
    return () => {
      here = false;
    };
  }, [part]);
  const words = useStringsLayers(loaded === null ? NO_LAYER : MEMBER);
  return words.state === "ready" ? loaded : null;
}

/**
 * STAGE 5, LANE L5K — COMPARE'S PLACE on a list and on an ad's page: all that either page's first
 * download carries of it. The button, the ticks and the bar arrive after the page is drawn.
 */
export function CompareOnListPlace(
  props: ComponentProps<(typeof import("./compare-on-list"))["CompareOnList"]>,
) {
  const part = useAfterPaint(ON_LIST);
  return part === null ? null : (
    <StringsLayerGate layers={["member"]}>
      <part.CompareOnList {...props} />
    </StringsLayerGate>
  );
}

export function CompareOnAdPlace(
  props: ComponentProps<(typeof import("./compare-on-ad"))["CompareOnAd"]>,
) {
  const part = useAfterPaint(ON_AD);
  return part === null ? null : (
    <StringsLayerGate layers={["member"]}>
      <part.CompareOnAd {...props} />
    </StringsLayerGate>
  );
}
