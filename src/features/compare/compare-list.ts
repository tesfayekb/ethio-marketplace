import { useSyncExternalStore } from "react";

import { PUBLIC_ID_RE } from "@/features/ad-page/address";
import { safeReturnPath } from "@/lib/return-path";

/**
 * STAGE 5, LANE L5K — THE COMPARE LIST: up to four ads of one category, in this browser's own
 * storage and nowhere else (DEC-949). The server learns the ids only when the comparison is
 * opened and keeps nothing of them. `from` is the list the ads were chosen on, so the comparison
 * leads back to it with its filters, order and place. A device that refuses storage holds the
 * list for the page's life.
 */
export const COMPARE_MOST = 4;
const KEY = "ethio.compare";

export interface CompareList {
  category: string | null;
  ads: readonly string[];
  from: string | null;
}
const NONE: CompareList = { category: null, ads: [], from: null };

/** What the storage holds, or none for anything that is not a list of this shape. */
function read(raw: string | null): CompareList {
  try {
    const held: unknown = JSON.parse(raw ?? "null");
    if (held === null || typeof held !== "object") return NONE;
    const { category, ads, from } = held as Record<string, unknown>;
    if (typeof category !== "string" || !Array.isArray(ads)) return NONE;
    const ids = readIds(ads);
    if (ids.length === 0) return NONE;
    return { category, ads: ids, from: typeof from === "string" ? safeReturnPath(from) : null };
  } catch {
    return NONE;
  }
}

/** Public ids only, each once, four at most. */
export function readIds(held: readonly unknown[]): string[] {
  const ids = held.filter((id): id is string => typeof id === "string" && PUBLIC_ID_RE.test(id));
  return [...new Set(ids)].slice(0, COMPARE_MOST);
}

let raw: string | null | undefined;
let list: CompareList = NONE;
const listeners = new Set<() => void>();

export function compareList(): CompareList {
  let now: string | null;
  try {
    now = window.localStorage.getItem(KEY);
  } catch {
    return list;
  }
  if (now !== raw) {
    raw = now;
    list = read(now);
  }
  return list;
}

function keep(next: CompareList): void {
  try {
    if (next.ads.length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    list = next;
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
export const useCompareList = () => useSyncExternalStore(subscribe, compareList, () => NONE);

/** What pressing an ad's tick did; `full` and `other` change nothing. */
export type Ticked = "added" | "removed" | "full" | "other";

export function tickAd(publicId: string, category: string): Ticked {
  const held = compareList();
  if (held.ads.includes(publicId)) {
    dropAd(publicId);
    return "removed";
  }
  if (held.ads.length > 0 && held.category !== category) return "other";
  if (held.ads.length >= COMPARE_MOST) return "full";
  keep({ ...held, category, ads: [...held.ads, publicId] });
  return "added";
}

export function dropAd(publicId: string): void {
  const held = compareList();
  keep({ ...held, ads: held.ads.filter((id) => id !== publicId) });
}

/** The list is these ads now, whatever it held. */
export function compareAds(ads: readonly string[], category: string, from?: string): void {
  keep({ category, ads: readIds(ads), from: from ?? compareList().from });
}

export const clearCompare = () => keep(NONE);

/** "Add another" on the comparison: the list it leads to opens with its ticks on, once. */
let resume = false;
export const resumeChoosing = () => {
  resume = true;
};
export function takeResume(): boolean {
  const was = resume;
  resume = false;
  return was;
}

/** The comparison's own address. */
export const compareHref = (ads: readonly string[]) => `/compare-ads?ads=${ads.join(",")}`;
