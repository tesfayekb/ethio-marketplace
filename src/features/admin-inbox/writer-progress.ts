import type { MessageKey } from "@/i18n";

import type { WriterState } from "./inbox-service";

const DAY_MS = 86_400_000;

/**
 * lovable-lx7 (item 2) — THE PROGRESS TOWARDS ANSWERING ALONE, every number from the door's read
 * (`admin_desk_writer`) and none typed here: the answers checked of those needed, the share of
 * them right in 100 (rounded DOWN, so 96.9 never reads as 97; null while nothing is checked), the
 * harmful ones, and the whole days since the first check, at most the days needed.
 */
export type WriterProgress = Readonly<{
  checked: number;
  needed: number;
  /** Right in 100, rounded down; null while nothing is checked. */
  share: number | null;
  shareNeeded: number;
  harmful: number;
  days: number;
  daysNeeded: number;
  /** The bar's fill, 0 to 100: the answers checked of those needed. */
  filled: number;
}>;

export function progressOf(state: WriterState, now: number): WriterProgress {
  const { reviews, rightPercent, days } = state.needs;
  const since = state.since === null ? Number.NaN : Date.parse(state.since);
  const passed = Number.isFinite(since) ? Math.floor((now - since) / DAY_MS) : 0;
  return {
    checked: state.reviewed,
    needed: reviews,
    share: state.reviewed === 0 ? null : Math.floor((state.right * 100) / state.reviewed),
    shareNeeded: rightPercent,
    harmful: state.harmful,
    days: Math.min(days, Math.max(0, passed)),
    daysNeeded: days,
    filled: reviews === 0 ? 100 : Math.min(100, Math.floor((state.reviewed * 100) / reviews)),
  };
}

/**
 * What "Answers alone" still lacks, from the same read, when the door refuses it (`barNotMet`):
 * the first number that is short, or the plain sentence when the read names none (the door also
 * weighs its newest checks, which it does not hand out).
 */
export function barMissing(
  state: WriterState,
  now: number,
): Readonly<{ key: MessageKey; values: Record<string, number> }> {
  const progress = progressOf(state, now);
  if (progress.checked < progress.needed)
    return {
      key: "admin.inbox.drafts.bar.reviews",
      values: { needed: progress.needed, checked: progress.checked },
    };
  if (progress.share !== null && progress.share < progress.shareNeeded)
    return {
      key: "admin.inbox.drafts.bar.right",
      values: { needed: progress.shareNeeded, right: progress.share },
    };
  if (progress.harmful > 0)
    return { key: "admin.inbox.drafts.bar.harmful", values: { count: progress.harmful } };
  if (progress.days < progress.daysNeeded)
    return {
      key: "admin.inbox.drafts.bar.days",
      values: { needed: progress.daysNeeded, days: progress.days },
    };
  return { key: "admin.inbox.drafts.bar.other", values: {} };
}
