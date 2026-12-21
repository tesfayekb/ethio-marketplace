import type { MessageKey } from "@/i18n";

/**
 * LX1 part 3 — THE SELLER'S REPLY TIME, the bands its minutes are said in. A module with no read
 * and no import but a type, so the seller line (src/features/posting/seller-line.tsx), drawn on
 * many pages, carries only these few lines; the one public read (`seller_reply_speed`, by the
 * ad's public id) lives beside its hook in use-reply-speed.ts, for the ad page alone, mounted
 * there once the failure crawl's allowance for its quiet failure lands (LX1 part 2). The door
 * answers a figure only from the site's minimum of answered conversations; null, a figure past
 * a day, and a failed read say nothing.
 */

/** The bands, shortest first: at most this many minutes reads as this sentence. */
export const REPLY_BANDS: ReadonlyArray<readonly [number, MessageKey]> = [
  [60, "adPage.seller.reply.hour"],
  [360, "adPage.seller.reply.hours"],
  [1440, "adPage.seller.reply.day"],
];

/** The sentence for a reply time, or null when there is nothing true to say. */
export function replySpeedKey(minutes: number | null): MessageKey | null {
  if (minutes === null || !Number.isFinite(minutes) || minutes < 0) return null;
  for (const [most, key] of REPLY_BANDS) if (minutes <= most) return key;
  return null;
}
