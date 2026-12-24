import type { DoorFamily } from "@/lib/door-family";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** The door refuses nothing: a failed ask falls back to showing the contacts, as before it existed. */
export const LISTING_MESSAGING_REFUSALS = {} as const satisfies DoorFamily<{
  doors: "listing_messaging";
}>;

/**
 * What the ad page asks before it offers a message: whether the ad takes a first message here
 * (its market has messaging on and its seller takes messages now), whether the ad is the caller's
 * own, the caller's conversation about it when one exists, and the seller's away end.
 */
export type ListingMessaging = Readonly<{
  open: boolean;
  own: boolean;
  conversation: string | null;
  /** INC-1715 — the end of the seller's away time, while the seller is away; null otherwise. */
  awayUntil: string | null;
  /**
   * The seller takes no message now though the market does (a closed shop, a paused account): the
   * door's one neutral word. No screen may guess which.
   */
  closed: boolean;
}>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

/** LX1 part 2 (DEC-658) — the read of `listing_messaging`, by the ad's public id, on the tap. */
export async function readListingMessaging(publicId: string): Promise<ListingMessaging> {
  const door = "listing_messaging";
  const { data, error } = await rpc(door, { p_listing: publicId });
  if (error) throw readFailed(error);
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw malformed(door);
  const answer = data as Record<string, unknown>;
  if (typeof answer["open"] !== "boolean") throw malformed(door);
  const conversation = answer["conversation"];
  if (conversation !== null && conversation !== undefined && typeof conversation !== "string")
    throw malformed(door);
  const away = answer["away_until"];
  if (away !== null && away !== undefined && typeof away !== "string") throw malformed(door);
  const closed = answer["closed"];
  if (closed !== null && closed !== undefined && typeof closed !== "string") throw malformed(door);
  return {
    awayUntil: typeof away === "string" && away !== "" ? away : null,
    closed: typeof closed === "string" && closed !== "",
    open: answer["open"],
    own: answer["own"] === true,
    conversation: typeof conversation === "string" && conversation !== "" ? conversation : null,
  };
}
