import { useEffect, useState } from "react";

import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";

const ROW = loadOnce(() => import("./recent-row"));
const STORE = loadOnce(() => import("./recent-store"));

/** Whether this device remembers any ad: the one line a page's first download carries. */
function remembers(): boolean {
  try {
    return window.localStorage.getItem("ethio.recent") !== null;
  } catch {
    return false;
  }
}

/**
 * STAGE 5, LANE L5C — the Recently viewed row's place under a list's end and under an ad. The row
 * and the store arrive after the page is drawn, the row only on a device that remembers an ad.
 * `seen` is the ad now open: it is remembered once the page stands, and left out of its own row.
 */
export function RecentPlace({ seen }: { seen?: string }) {
  const [row, setRow] = useState<Awaited<ReturnType<typeof ROW.load>> | null>(null);
  useEffect(() => {
    let here = true;
    if (remembers())
      ROW.load().then(
        (loaded) => {
          if (here) setRow(loaded);
        },
        (error: unknown) => reportOnDemandFailure("recently viewed", error),
      );
    if (seen !== undefined)
      STORE.load().then(
        ({ rememberAd }) => rememberAd(seen),
        (error: unknown) => reportOnDemandFailure("recently viewed", error),
      );
    return () => {
      here = false;
    };
  }, [seen]);
  if (row === null) return null;
  return <row.RecentRow {...(seen === undefined ? {} : { except: seen })} />;
}
