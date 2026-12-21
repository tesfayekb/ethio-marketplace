import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * LX1 part 3 — THE SELLER'S REPLY TIME on the ad page: the one public read (`seller_reply_speed`,
 * by the ad's public id) and the bands its minutes are said in. Apart from the messages' service,
 * so the ad page's first download never carries it. The door answers a figure only from the
 * site's minimum of answered conversations; null, a figure past a day, and a failed read say
 * nothing.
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

/** The door refuses nothing a visitor can meet or mend: the read's failure draws no line. */
export const REPLY_SPEED_REFUSALS = {} as const satisfies DoorFamily<{
  doors: "seller_reply_speed";
  unreachable: {
    unknownDial: "met only when the reply-speed dial's site row is missing from the dials list, a configuration fault; the ad page draws no reply line for a failed read";
  };
}>;

/** The seller's usual reply time in minutes for a live ad; null when the door has none to give. */
export async function readReplySpeed(publicId: string): Promise<number | null> {
  const door = "seller_reply_speed";
  const { data, error } = await rpc(door, { p_listing: publicId });
  if (error) throw readFailed(error);
  // An ad that is not live answers null whole.
  if (data === null) return null;
  if (typeof data !== "object" || Array.isArray(data))
    throw new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
  const minutes = (data as Record<string, unknown>)["minutes"];
  if (minutes === null || minutes === undefined) return null;
  if (typeof minutes !== "number" || !Number.isFinite(minutes))
    throw new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
  return minutes;
}
