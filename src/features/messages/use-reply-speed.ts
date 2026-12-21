import { useEffect, useState } from "react";

import { errorText } from "@/lib/error-text";

import { readReplySpeed } from "./reply-speed";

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
