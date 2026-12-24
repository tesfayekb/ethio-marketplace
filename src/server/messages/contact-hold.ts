import { z } from "zod";

import { uuid } from "@/lib/schemas/primitives";
import type { Admin } from "@/server/jobs/job-core";

import { hideContact, holdsContact } from "./rules";

/**
 * Cursor stage 3 x1 (contract 2, DEC-663) — WHILE A STRIKE LASTS, A CONTACT DETAIL IS HIDDEN. The send
 * core (send.ts) asks `textToStore` what the store is to keep, after `checkMessage` has passed the text
 * and before `message_store` is asked:
 *
 *   - a text that holds no phone number and no e-mail address is stored as it came, and nothing is
 *     read: the commonest message costs no call;
 *   - otherwise `standing_state` (the ladder's one reader, service-only) is asked for the sender and,
 *     when the sender carries no live strike on the MESSAGING track, for the person on the other
 *     side; when either carries one the text is stored with each detail replaced by its mark
 *     (`hideContact`, rules.ts), so a person struck on the messaging track neither sends nor
 *     receives a contact detail. The messaging track alone is read (DEC-711): a posting strike
 *     (a refused ad) alone replaces nothing. `reveal_listing_contact` is a different reading and is
 *     not repeated here: it closes Show contact to the VIEWER's own messaging-track strike alone
 *     and never to a seller's (DEC-710).
 *
 * The other side is read only when the sender is a party of the conversation it names, or from the
 * ad it names; it is the parties of the OTHER ROLE (cursor-stage3-x2: a shop's side holds several
 * people, so a member never reads a colleague as the other side). A way in that names nobody the
 * sender may write to reads nothing more, and the store
 * answers it as it always did. Every read is a read: nothing here writes, spends a dial or sends.
 * A database failure or an answer out of shape THROWS (the route mechanism's outer catch answers
 * its one typed server error): a message is never stored unhidden because a strike could not be read.
 *
 * What it cannot do: it hides at the moment of sending. A detail stored before either person carried
 * a strike is shown as it was stored (no read path of ours changes a stored body).
 */

export type ContactWay = {
  /** The person who sends: the session's own user id. */
  sender: string;
  /** The conversation the message goes into, or null when it opens one from an ad. */
  conversation: string | null;
  /** The public id of the ad it opens a conversation about, or null when it names a conversation. */
  listing: string | null;
  /** The text `checkMessage` passed. */
  text: string;
};

/** The one thing read of a person's standing here: the live strikes of the messaging track (DEC-711). */
const StandingAnswer = z.object({ messaging: z.object({ strikes: z.number().int().min(0) }) });

const PartyRows = z.array(z.object({ user_id: uuid, role: z.enum(["buyer", "seller"]) }));
const SellerRow = z.object({ seller_id: uuid }).nullable();

/** Whether `person` carries a live strike on the messaging track. */
async function carriesStrike(service: Admin, person: string): Promise<boolean> {
  const { data, error } = await service.rpc("standing_state", { p_person: person });
  if (error) throw new Error(`standing_state: ${error.message}`);
  const answer = StandingAnswer.safeParse(data);
  if (!answer.success) throw new Error("standing_state: answer out of shape");
  return answer.data.messaging.strikes > 0;
}

/** The people the sender writes to: the parties of the other role, or the ad's seller; else nobody. */
async function otherSide(service: Admin, way: ContactWay): Promise<string[]> {
  if (way.conversation !== null) {
    const { data, error } = await service
      .from("conversation_parties")
      .select("user_id, role")
      .eq("conversation_id", way.conversation);
    if (error) throw new Error(`conversation_parties: ${error.message}`);
    const parsed = PartyRows.safeParse(data);
    if (!parsed.success) throw new Error("conversation_parties: answer out of shape");
    const own = parsed.data.find((row) => row.user_id === way.sender);
    if (own === undefined) return [];
    return parsed.data.filter((row) => row.role !== own.role).map((row) => row.user_id);
  }
  if (way.listing === null) return [];
  const { data, error } = await service
    .from("listings")
    .select("seller_id")
    .eq("public_id", way.listing)
    .maybeSingle();
  if (error) throw new Error(`listings: ${error.message}`);
  const parsed = SellerRow.safeParse(data);
  if (!parsed.success) throw new Error("listings: answer out of shape");
  return parsed.data === null || parsed.data.seller_id === way.sender
    ? []
    : [parsed.data.seller_id];
}

/** The text the store is to keep: as it came, or with each phone number and e-mail address hidden. */
export async function textToStore(service: Admin, way: ContactWay): Promise<string> {
  if (!holdsContact(way.text)) return way.text;
  if (await carriesStrike(service, way.sender)) return hideContact(way.text);
  for (const other of await otherSide(service, way)) {
    if (await carriesStrike(service, other)) return hideContact(way.text);
  }
  return way.text;
}
