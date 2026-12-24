import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MARKS } from "@/server/screening/clean";

import { checkMessage, hideContact, holdsContact } from "./rules";

/**
 * Cursor stage 3 x1 (contract 2, DEC-663, DEC-711) — THE RULES MODULE UNDER A STRIKE, STA-1 to STA-7
 * and STA-9. The service client is the test's own: it answers `standing_state` in the standing's own
 * shape (a track each for the messaging strikes and the posting strikes, and their total) from two
 * tables of live strikes, the parties of a conversation and the seller of an ad from tables, and
 * writes every read it was asked, in order, so "nothing is read" and "the other side is read" are
 * each proven. Every id is made at run time; the phone number and the address are made of parts, and
 * are fictional.
 */
const SENDER = randomUUID();
const OTHER = randomUUID();
const CONVERSATION = randomUUID();
const LISTING = "2345678923";
const PHONE = ["+1", "555", "010", "0199"].join(" ");
const EMAIL = ["seller.name", "example.org"].join("@");

const NONE = Symbol("no answer set");

const world = {
  /** The live strikes of the messaging track, by person. */
  strikes: new Map<string, number>(),
  /** The live strikes of the posting track, by person. */
  posting: new Map<string, number>(),
  parties: new Map<string, string[]>(),
  /** A party's role where a test sets one; else the sender is the buyer and the rest are sellers. */
  roles: new Map<string, "buyer" | "seller">(),
  sellers: new Map<string, string>(),
  /** An open shop's id by its owner; its people are set in `parties` under the shop's id. */
  shops: new Map<string, string>(),
  /** The people of a shop or a conversation's side who may no longer act for the seller. */
  left: new Set<string>(),
  reads: [] as string[],
  failure: null as { message: string } | null,
  standingAnswer: NONE as unknown,
};

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: (name: string, args: { p_person: string; p_seller?: string }) => {
      // the shop's three reads (contract 9)
      if (name === "seller_shop" || name === "shop_right" || name === "conversation_side") {
        world.reads.push(`rpc ${name}`);
        const data =
          name === "seller_shop"
            ? (world.shops.get(args.p_seller ?? "") ?? null)
            : name === "shop_right"
              ? !world.left.has(args.p_person)
              : world.left.has(args.p_person)
                ? null
                : "seller";
        return Promise.resolve({ data, error: null });
      }
      world.reads.push(`rpc ${name} ${args.p_person === SENDER ? "sender" : "other"}`);
      const messaging = world.strikes.get(args.p_person) ?? 0;
      const posting = world.posting.get(args.p_person) ?? 0;
      return Promise.resolve({
        data:
          world.standingAnswer === NONE
            ? {
                posting: { strikes: posting, limit_ends: null },
                messaging: { strikes: messaging, limit_ends: null },
                strikes: messaging + posting,
                frozen: false,
                list: [],
              }
            : world.standingAnswer,
        error: name === "standing_state" ? world.failure : null,
      });
    },
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, value: string) => {
          world.reads.push(`from ${table}`);
          const rows = (world.parties.get(value) ?? []).map((user_id) => ({
            user_id,
            role: world.roles.get(user_id) ?? (user_id === SENDER ? "buyer" : "seller"),
          }));
          const seller = world.sellers.get(value);
          return Object.assign(Promise.resolve({ data: rows, error: null }), {
            maybeSingle: () =>
              Promise.resolve({
                data: seller === undefined ? null : { seller_id: seller },
                error: null,
              }),
          });
        },
      }),
    }),
  },
}));

const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
const { textToStore } = await import("./contact-hold");

const way = (over: Partial<Parameters<typeof textToStore>[1]> = {}) => ({
  sender: SENDER,
  conversation: CONVERSATION,
  listing: null,
  text: `Call me on ${PHONE} tonight`,
  ...over,
});

beforeEach(() => {
  world.strikes = new Map();
  world.posting = new Map();
  world.parties = new Map([[CONVERSATION, [SENDER, OTHER]]]);
  world.roles = new Map();
  world.sellers = new Map([[LISTING, OTHER]]);
  world.shops = new Map();
  world.left = new Set();
  world.reads = [];
  world.failure = null;
  world.standingAnswer = NONE;
});

describe("the rules module under a strike (contract 2)", () => {
  it("STA-1 a phone number a struck person sends is stored as its mark, and the other side is not read", async () => {
    world.strikes.set(SENDER, 1);
    const stored = await textToStore(supabaseAdmin, way());
    expect(stored).toBe(`Call me on ${MARKS.phone} tonight`);
    expect(world.reads).toEqual(["rpc standing_state sender"]);
    // an ad's first message is hidden the same way
    world.reads = [];
    expect(await textToStore(supabaseAdmin, way({ conversation: null, listing: LISTING }))).toBe(
      `Call me on ${MARKS.phone} tonight`,
    );
    expect(world.reads).toEqual(["rpc standing_state sender"]);
  });

  it("STA-2 a phone number written to a struck person is stored as its mark, in a conversation and from an ad", async () => {
    world.strikes.set(OTHER, 2);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${MARKS.phone} tonight`);
    expect(world.reads).toEqual([
      "rpc standing_state sender",
      "from conversation_parties",
      "rpc standing_state other",
    ]);
    world.reads = [];
    expect(await textToStore(supabaseAdmin, way({ conversation: null, listing: LISTING }))).toBe(
      `Call me on ${MARKS.phone} tonight`,
    );
    expect(world.reads).toEqual([
      "rpc standing_state sender",
      "from listings",
      "rpc standing_state other",
    ]);
  });

  it("STA-3 an e-mail address is stored as its mark, beside a phone number in the same text, and an address keeps the digits inside it", async () => {
    world.strikes.set(SENDER, 1);
    expect(await textToStore(supabaseAdmin, way({ text: `Write to ${EMAIL} please` }))).toBe(
      `Write to ${MARKS.email} please`,
    );
    expect(
      await textToStore(supabaseAdmin, way({ text: `${EMAIL} or ${PHONE}, either one` })),
    ).toBe(`${MARKS.email} or ${MARKS.phone}, either one`);
    const digits = ["name", "1234567@example.org"].join("");
    expect(await textToStore(supabaseAdmin, way({ text: `mail ${digits}` }))).toBe(
      `mail ${MARKS.email}`,
    );
  });

  it("STA-4 a message with neither is stored as it came, and nothing is read, whoever carries a strike", async () => {
    world.strikes.set(SENDER, 3);
    world.strikes.set(OTHER, 3);
    const text = "Is the chair still available? I can collect it at 5 pm; the price was 1500.";
    expect(holdsContact(text)).toBe(false);
    expect(hideContact(text)).toBe(text);
    expect(await textToStore(supabaseAdmin, way({ text }))).toBe(text);
    expect(world.reads).toEqual([]);
    // a link to one of our own ads holds ten digits that are no phone number: nothing is hidden or read
    const link = `Is this the one? https://ethio.com/ad/${LISTING}`;
    expect(holdsContact(link)).toBe(false);
    expect(await textToStore(supabaseAdmin, way({ text: link }))).toBe(link);
    expect(world.reads).toEqual([]);
  });

  it("STA-5 the mark is the screening's own, holds no digit and no at sign, and is a fixed point the rules accept", () => {
    expect(MARKS.phone).toBe("[phone]");
    expect(MARKS.email).toBe("[email]");
    const hidden = hideContact(`Call ${PHONE} or write ${EMAIL}`);
    expect(hidden).toBe(`Call ${MARKS.phone} or write ${MARKS.email}`);
    expect(hidden).not.toMatch(/[0-9@]/u);
    expect(holdsContact(hidden)).toBe(false);
    expect(hideContact(hidden)).toBe(hidden);
    expect(checkMessage(hidden)).toEqual({ ok: true, text: hidden });
    // the full-width forms an evasion would use are read as the plain ones
    const wide = "０９１１２３４５６７ and seller＠example.org";
    expect(holdsContact(wide)).toBe(true);
    expect(hideContact(wide)).toBe(`${MARKS.phone} and ${MARKS.email}`);
    // our own link is kept whole beside a hidden number, even one written right after it; a number
    // cannot be made across a link
    const link = `https://ethio.com/ad/${LISTING}`;
    const bare = ["0911", "234567"].join("");
    expect(hideContact(`see ${link} or call ${PHONE}`)).toBe(`see ${link} or call ${MARKS.phone}`);
    expect(hideContact(`${link} ${bare}`)).toBe(`${link} ${MARKS.phone}`);
    expect(hideContact(`${link} ${link}`)).toBe(`${link} ${link}`);
  });

  it("STA-6 a person without a strike, writing to a person without one, is stored as they wrote, and the way in that names nobody is read no further", async () => {
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    expect(world.reads).toEqual([
      "rpc standing_state sender",
      "from conversation_parties",
      "rpc standing_state other",
    ]);
    // the sender is no party of the conversation: the other side's standing is never read (the store refuses)
    world.reads = [];
    world.strikes.set(OTHER, 1);
    world.parties.set(CONVERSATION, [OTHER, randomUUID()]);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    expect(world.reads).toEqual(["rpc standing_state sender", "from conversation_parties"]);
    // the ad is the sender's own, or names no seller: nothing more is read
    world.reads = [];
    world.sellers.set(LISTING, SENDER);
    expect(await textToStore(supabaseAdmin, way({ conversation: null, listing: LISTING }))).toBe(
      `Call me on ${PHONE} tonight`,
    );
    expect(world.reads).toEqual(["rpc standing_state sender", "from listings"]);
    world.reads = [];
    expect(
      await textToStore(supabaseAdmin, way({ conversation: null, listing: "9999999999" })),
    ).toBe(`Call me on ${PHONE} tonight`);
    expect(world.reads).toEqual(["rpc standing_state sender", "from listings"]);
  });

  it("STA-7 a strike that cannot be read throws, and never stores the text unhidden", async () => {
    world.failure = { message: "boom" };
    await expect(textToStore(supabaseAdmin, way())).rejects.toThrow("standing_state: boom");
    world.failure = null;
    // the total alone is no track's reading (DEC-711): the messaging track is named or the answer is out of shape
    const outOfShape = [
      null,
      {},
      { strikes: -1 },
      { strikes: "1" },
      { strikes: 1 },
      { posting: { strikes: 1 } },
      { messaging: {} },
      { messaging: { strikes: -1 } },
      { messaging: { strikes: "1" } },
      "none",
    ];
    for (const answer of outOfShape) {
      world.standingAnswer = answer;
      await expect(textToStore(supabaseAdmin, way())).rejects.toThrow(
        "standing_state: answer out of shape",
      );
    }
  });

  it("STA-10 the other side is read by its role: a buyer's detail is hidden when any person on the seller's side is struck, and a shop member never reads a colleague as the other side", async () => {
    const colleague = randomUUID();
    const buyer = randomUUID();
    // the sender is the buyer: the second seller-side person carries the strike
    world.parties.set(CONVERSATION, [SENDER, OTHER, colleague]);
    world.strikes.set(colleague, 1);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${MARKS.phone} tonight`);
    // the sender is a member of the shop: the colleague is on their own side, the buyer is the other
    world.reads = [];
    world.parties.set(CONVERSATION, [colleague, SENDER, buyer]);
    world.roles = new Map([
      [SENDER, "seller"],
      [colleague, "seller"],
      [buyer, "buyer"],
    ]);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    expect(world.reads).toEqual([
      "rpc standing_state sender",
      "from conversation_parties",
      "rpc standing_state other",
    ]);
    world.strikes.set(buyer, 1);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${MARKS.phone} tonight`);
  });

  it("STA-11 a first message about a shop's ad is hidden when a member who answers for the shop is struck, and not for one who no longer does", async () => {
    const shop = randomUUID();
    const agent = randomUUID();
    world.shops.set(OTHER, shop);
    world.parties.set(shop, [OTHER, agent]);
    world.strikes.set(agent, 1);
    const first = way({ conversation: null, listing: LISTING });
    expect(await textToStore(supabaseAdmin, first)).toBe(`Call me on ${MARKS.phone} tonight`);
    world.left.add(agent);
    expect(await textToStore(supabaseAdmin, first)).toBe(`Call me on ${PHONE} tonight`);
  });

  it("STA-12 in a shop's conversation the strike of a member who left hides nothing", async () => {
    const former = randomUUID();
    world.parties.set(CONVERSATION, [SENDER, OTHER, former]);
    world.strikes.set(former, 1);
    world.left.add(former);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    world.left.clear();
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${MARKS.phone} tonight`);
  });

  it("STA-9 a posting strike alone replaces nothing, on either side, and a messaging strike beside it still does", async () => {
    // the sender carries a posting strike only: the text is stored as it came, and the other side is read
    world.posting.set(SENDER, 2);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    expect(world.reads).toEqual([
      "rpc standing_state sender",
      "from conversation_parties",
      "rpc standing_state other",
    ]);
    // the person written to carries a posting strike only: nothing is replaced, from an ad as well
    world.reads = [];
    world.posting.clear();
    world.posting.set(OTHER, 3);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${PHONE} tonight`);
    expect(await textToStore(supabaseAdmin, way({ conversation: null, listing: LISTING }))).toBe(
      `Call me on ${PHONE} tonight`,
    );
    // a posting strike beside a messaging strike changes nothing: the messaging one replaces
    world.reads = [];
    world.posting.set(SENDER, 1);
    world.strikes.set(SENDER, 1);
    expect(await textToStore(supabaseAdmin, way())).toBe(`Call me on ${MARKS.phone} tonight`);
    expect(world.reads).toEqual(["rpc standing_state sender"]);
  });
});
