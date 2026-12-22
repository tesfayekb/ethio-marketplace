import type { DoorFamily } from "@/lib/door-family";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** The door refuses nothing: a failed ask falls back to showing the contacts, as before it existed. */
export const LISTING_MESSAGING_REFUSALS = {} as const satisfies DoorFamily<{
  doors: "listing_messaging";
}>;

/**
 * What the ad page asks before it offers a message: whether the ad takes a first message here
 * (its market has messaging on), whether the ad is the caller's own, and the caller's
 * conversation about it when one exists.
 */
export type ListingMessaging = Readonly<{
  open: boolean;
  own: boolean;
  conversation: string | null;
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
  return {
    open: answer["open"],
    own: answer["own"] === true,
    conversation: typeof conversation === "string" && conversation !== "" ? conversation : null,
  };
}
