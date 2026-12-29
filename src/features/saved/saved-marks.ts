import { useEffect, useSyncExternalStore } from "react";

import type { FailureKind } from "@/components/shell/failure-reason";
import type { SaveRefusal } from "@/features/ad-page/ad-page-refusals";
import type { MessageKey } from "@/i18n";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";

const HEART_CALLS = loadOnce(() => import("./heart-act"));

/**
 * STAGE 5, LANE L5C — WHICH ADS THE VIEWER HAS SAVED, for every card of a page. One small store:
 * a card's heart asks for its ad once it is drawn, the asks of one moment go out as one read
 * (`saved_state`, at most fifty ads a call), and nothing is asked for a signed-out visitor. The
 * calls live in `heart-act.ts`, on demand, so a card's first paint carries this store alone.
 */

export type HeartMark = {
  /** null: not known yet (or the read failed). */
  saved: boolean | null;
  busy: boolean;
  refusal: { reason: SaveRefusal; until?: string; most?: string } | null;
  /** INC-1968 — the read failed: why, and its words (the heart draws the shared failed mark). */
  failed: { reason: FailureKind; diagnostic: string; words: MessageKey } | null;
};

const UNKNOWN: HeartMark = { saved: null, busy: false, refusal: null, failed: null };

let viewer: string | null = null;
let marks = new Map<string, HeartMark>();
let wanted = new Set<string>();
const listeners = new Set<() => void>();

const tell = () => {
  for (const listener of listeners) listener();
};

export const markOf = (publicId: string): HeartMark => marks.get(publicId) ?? UNKNOWN;

/** One ad's mark changed; `null` when the viewer changed since the caller asked. */
export function setMark(asker: string, publicId: string, change: Partial<HeartMark>): void {
  if (asker !== viewer) return;
  marks.set(publicId, { ...markOf(publicId), ...change });
  tell();
}

/** A new viewer (a sign-in, a sign-out) knows nothing of the last one's ads. */
function seenBy(viewerId: string | null): void {
  if (viewerId === viewer) return;
  viewer = viewerId;
  marks = new Map();
  wanted = new Set();
}

function want(viewerId: string, publicId: string): void {
  if (marks.has(publicId) || wanted.has(publicId)) return;
  wanted.add(publicId);
  if (wanted.size > 1) return;
  setTimeout(() => {
    const ids = [...wanted];
    wanted = new Set();
    if (ids.length === 0 || viewer !== viewerId) return;
    HEART_CALLS.load().then(
      ({ readSaved }) => readSaved(viewerId, ids),
      (error: unknown) => reportOnDemandFailure("the heart on a card", error),
    );
  }, 0);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The heart's state for one ad; asks for it after the card is drawn. */
export function useHeartMark(viewerId: string | null, publicId: string): HeartMark {
  useEffect(() => {
    seenBy(viewerId);
    if (viewerId !== null) want(viewerId, publicId);
  }, [viewerId, publicId]);
  const mark = useSyncExternalStore(
    subscribe,
    () => markOf(publicId),
    () => UNKNOWN,
  );
  return viewerId === null || viewerId !== viewer ? UNKNOWN : mark;
}

/** For tests: an empty store. */
export function forgetMarks(): void {
  viewer = null;
  marks = new Map();
  wanted = new Set();
  tell();
}
