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
 * people, so a member never reads a colleague as the other side; a member who left is not of it,
 * and a first message's side is the seller and the shop's members who answer for it now). A way
 * in that names nobody the sender may write to reads nothing more, and the store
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
const MemberRows = z.array(z.object({ user_id: uuid }));
const Side = z.enum(["buyer", "seller"]).nullable();

/** Whether `person` carries a live strike on the messaging track. */
async function carriesStrike(service: Admin, person: string): Promise<boolean> {
  const { data, error } = await service.rpc("standing_state", { p_person: person });
  if (error) throw new Error(`standing_state: ${error.message}`);
  const answer = StandingAnswer.safeParse(data);
  if (!answer.success) throw new Error("standing_state: answer out of shape");
  return answer.data.messaging.strikes > 0;
}

/**
 * Whether a party of a shop's conversation still acts for its seller: a member who left keeps the
 * row (`conversation_side`, contract 9, is the one answer to who may act now).
 */
async function stillActs(service: Admin, conversation: string, person: string): Promise<boolean> {
  const { data, error } = await service.rpc("conversation_side", {
    p_conversation: conversation,
    p_person: person,
  });
  if (error) throw new Error(`conversation_side: ${error.message}`);
  const side = Side.safeParse(data);
  if (!side.success) throw new Error("conversation_side: answer out of shape");
  return side.data === "seller";
}

/** The members of the seller's open shop who may answer for it now; none with no shop. */
async function shopMembers(service: Admin, seller: string): Promise<string[]> {
  const shop = await service.rpc("seller_shop", { p_seller: seller });
  if (shop.error) throw new Error(`seller_shop: ${shop.error.message}`);
  const id = uuid.nullable().safeParse(shop.data);
  if (!id.success) throw new Error("seller_shop: answer out of shape");
  if (id.data === null) return [];
  const people = await service.from("shop_people").select("user_id").eq("shop_id", id.data);
  if (people.error) throw new Error(`shop_people: ${people.error.message}`);
  const rows = MemberRows.safeParse(people.data);
  if (!rows.success) throw new Error("shop_people: answer out of shape");
  const members: string[] = [];
  for (const { user_id: person } of rows.data) {
    if (person === seller) continue;
    const right = await service.rpc("shop_right", {
      p_person: person,
      p_shop: id.data,
      p_right: "messages",
    });
    if (right.error) throw new Error(`shop_right: ${right.error.message}`);
    const holds = z.boolean().safeParse(right.data);
    if (!holds.success) throw new Error("shop_right: answer out of shape");
    if (holds.data) members.push(person);
  }
  return members;
}

/**
 * Whether a person the sender writes to carries a strike: in a conversation, a party of the other
 * role (on a shop's side, one who still acts for it); from an ad, its seller and the members who
 * answer for the seller's shop. A way in that names nobody reads nothing more.
 */
async function otherSideStruck(service: Admin, way: ContactWay): Promise<boolean> {
  if (way.conversation !== null) {
    const { data, error } = await service
      .from("conversation_parties")
      .select("user_id, role")
      .eq("conversation_id", way.conversation);
    if (error) throw new Error(`conversation_parties: ${error.message}`);
    const parsed = PartyRows.safeParse(data);
    if (!parsed.success) throw new Error("conversation_parties: answer out of shape");
    const own = parsed.data.find((row) => row.user_id === way.sender);
    if (own === undefined) return false;
    const others = parsed.data.filter((row) => row.role !== own.role);
    for (const { user_id: other } of others) {
      if (!(await carriesStrike(service, other))) continue;
      if (others.length === 1 || (await stillActs(service, way.conversation, other))) return true;
    }
    return false;
  }
  if (way.listing === null) return false;
  const { data, error } = await service
    .from("listings")
    .select("seller_id")
    .eq("public_id", way.listing)
    .maybeSingle();
  if (error) throw new Error(`listings: ${error.message}`);
  const parsed = SellerRow.safeParse(data);
  if (!parsed.success) throw new Error("listings: answer out of shape");
  if (parsed.data === null || parsed.data.seller_id === way.sender) return false;
  if (await carriesStrike(service, parsed.data.seller_id)) return true;
  for (const member of await shopMembers(service, parsed.data.seller_id)) {
    if (member !== way.sender && (await carriesStrike(service, member))) return true;
  }
  return false;
}

/** The text the store is to keep: as it came, or with each phone number and e-mail address hidden. */
export async function textToStore(service: Admin, way: ContactWay): Promise<string> {
  if (!holdsContact(way.text)) return way.text;
  if (await carriesStrike(service, way.sender)) return hideContact(way.text);
  return (await otherSideStruck(service, way)) ? hideContact(way.text) : way.text;
}
