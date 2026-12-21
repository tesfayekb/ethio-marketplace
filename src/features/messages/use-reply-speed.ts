import { useEffect, useState } from "react";

import type { DoorFamily } from "@/lib/door-family";
import { errorText } from "@/lib/error-text";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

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

/**
 * LX1 part 3 — the ad page's read of the seller's usual reply time, after the first paint: null
 * until it answers, and null for an ad that asks for none (`live` false). A failed read is logged
 * and stays null, so the page draws no reply line rather than a wrong one.
 */
export function useReplySpeed(publicId: string, live: boolean): number | null {
  const [minutes, setMinutes] = useState<number | null>(null);
  useEffect(() => {
    setMinutes(null);
    if (!live) return;
    let active = true;
    readReplySpeed(publicId).then(
      (answer) => {
        if (active) setMinutes(answer);
      },
      (error: unknown) => console.warn(`[reply-speed] seller_reply_speed: ${errorText(error)}`),
    );
    return () => {
      active = false;
    };
  }, [publicId, live]);
  return minutes;
}
