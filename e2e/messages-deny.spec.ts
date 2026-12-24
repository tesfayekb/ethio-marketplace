import { randomBytes, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import { doorAnswer, doorRefusal } from "./helpers/door-answer";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import { destroyLegalKind, seedLegalDocument, seedLegalVersion } from "./helpers/legal-scratch";
import { updateListingRow } from "./helpers/listing-seed";
import { anchorOf, seedScratchChain } from "./helpers/locations";
import { writeMarketFeature } from "./helpers/market-features";
import { seedCategoryBranch } from "./helpers/posting";
import {
  freshMember,
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { passwordGrant } from "./helpers/session";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 B1 (DEC-661, DEC-685, DEC-690) — THE CONVERSATIONS STORE, REFUSALS AND ANSWERS, ON
 * SCRATCH ROWS (MSD-1..8; cursor-stage3-x1b: MRD-1 to MRD-3).
 *
 * Every test makes its own scratch market (a country and its registry row, switched on for messages only
 * where the test says so), its own place in it, a seller, a buyer and the ads, all fresh accounts (a
 * conversation cascades with its account, so no pooled person is ever a party: pool-reset-map.ts). The
 * real `messages` pause switch and every real market's switch are never touched: the paused branch is
 * proven by the migration's own proofs under a rollback. People are signed in from node (a bearer), the
 * route is called over HTTP and the four doors as the person, so what a test reads is what a browser's
 * client reads. A conversation, its two party rows and its messages go with the ad that holds them
 * (cascade); the market goes after the ads (`reapScreening`).
 *
 * LIMITS: no message is delivered here by the judge (its outcomes are `messages-judge.spec.ts`'s and the
 * migrations' proofs'): the one test that reads a delivered or a hidden message (MSD-4) writes the state
 * itself, on its own scratch row, as the judge writes it.
 */

const SEND = "/api/messages/send";

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function rowOf(value: unknown, what: string): Row {
  if (!isRow(value)) throw new Error(`[e2e:msd] ${what}: not an object: ${JSON.stringify(value)}`);
  return value;
}

function rowsOf(value: unknown, what: string): Row[] {
  if (!Array.isArray(value))
    throw new Error(`[e2e:msd] ${what}: not a list: ${JSON.stringify(value)}`);
  return value.map((item) => rowOf(item, what));
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string" || value === "")
    throw new Error(`[e2e:msd] ${what}: not a text: ${JSON.stringify(value)}`);
  return value;
}

/** A door's answer when it said yes, read whole (the error is null and the payload is an object). */
function payloadOf(call: { data: unknown; error: string | null }, what: string): Row {
  if (call.error !== null) throw new Error(`[e2e:msd] ${what}: refused: ${call.error}`);
  return rowOf(call.data, what);
}

test.describe("CONVERSATIONS — the send route and the four doors, refusals and answers (stage 3, b1)", () => {
  const reap = screeningReap();
  const kinds: string[] = [];

  test.afterEach(async () => {
    try {
      for (const kind of kinds.splice(0)) await destroyLegalKind("msd", kind);
    } finally {
      await reapScreening(reap);
    }
  });

  /** A scratch market, a place in it, a seller, a buyer and one live ad of the seller's. */
  async function scene(options: { open: boolean }) {
    const market = await scratchMarket();
    reap.markets.push(market);
    if (options.open) await switchMessages(market.code, true);
    const seller = await scratchFreshSeller(reap);
    // The buyer needs a public name too: the gate refuses a sender with none (DEC-669).
    const buyer = await scratchFreshSeller(reap);
    const chain = await seedScratchChain(market.code);
    reap.regions.push(String(chain.region.slug));
    const placed = { ...seller, cityId: String(chain.city.id) };
    const ad = await adOf(placed, market.code);
    return { market, seller, buyer, placed, ad };
  }

  /** A live ad of the seller whose place and home are the scratch market's. */
  async function adOf(placed: Parameters<typeof seedAd>[1], code: string) {
    const id = await seedAd(reap, placed, "active", { home_country_code: code });
    const read = await adminClient().from("listings").select("public_id").eq("id", id).single();
    expect(read.error, "reading the ad's public id").toBeNull();
    return { id, publicId: text(read.data?.public_id, "the ad's public id") };
  }

  async function switchMessages(code: string, open: boolean) {
    await writeMarketFeature(code, "messages", open);
  }

  /** POST the send route as `person`, the way a browser's client does: a bearer and a JSON body. */
  async function send(request: APIRequestContext, person: TestUser, body: Row) {
    const token = (await passwordGrant(person.email, person.password)).access_token;
    const response = await request.post(SEND, {
      headers: { Authorization: `Bearer ${token}` },
      data: body,
    });
    return { status: response.status(), body: rowOf(await response.json(), "the route's answer") };
  }

  /** What a person has stored as a sender or a buyer, and the dial counts the store spent for them. */
  async function stored(person: TestUser) {
    const db = adminClient();
    const conversations = await db.from("conversations").select("id").eq("buyer_id", person.id);
    const messages = await db.from("messages").select("id").eq("sender_id", person.id);
    const dials = await db.from("rate_limits").select("action, count").eq("key", person.id);
    expect(conversations.error, "reading conversations").toBeNull();
    expect(messages.error, "reading messages").toBeNull();
    expect(dials.error, "reading the dial counters").toBeNull();
    const totals = new Map<string, number>();
    for (const row of dials.data ?? [])
      totals.set(row.action, (totals.get(row.action) ?? 0) + row.count);
    return {
      conversations: (conversations.data ?? []).length,
      messages: (messages.data ?? []).length,
      dials: [...totals]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([action, count]) => `${action}=${count}`),
    };
  }

  const NOTHING = { conversations: 0, messages: 0, dials: [] };

  async function partiesOf(conversation: string) {
    const read = await adminClient()
      .from("conversation_parties")
      .select("user_id, role, last_seen_seq, archived_at, country_code")
      .eq("conversation_id", conversation);
    expect(read.error, "reading the party rows").toBeNull();
    return read.data ?? [];
  }

  test("MSD-1 a buyer's first message stores one conversation with its two party rows and one pending message in the ad's place's market, and spends one count of each dial", async ({
    request,
  }) => {
    const { market, seller, buyer, ad } = await scene({ open: true });
    const words = `Is it still available? ${randomBytes(4).toString("hex")}`;
    const answer = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: `  ${words}  `,
    });
    expect(answer.status, `MSD-1: the route answered ${JSON.stringify(answer.body)}`).toBe(200);
    expect(answer.body).toMatchObject({ ok: true, seq: 1, state: "pending", replay: false });
    const conversation = text(answer.body["conversation"], "MSD-1: the conversation");

    const conversations = await adminClient()
      .from("conversations")
      .select("*")
      .eq("id", conversation);
    expect(conversations.error).toBeNull();
    expect(conversations.data).toHaveLength(1);
    expect(conversations.data?.[0]).toMatchObject({
      listing_id: ad.id,
      buyer_id: buyer.id,
      seller_id: seller.id,
      country_code: market.code,
      next_seq: 2,
    });
    const parties = await partiesOf(conversation);
    expect(parties.map((row) => `${row.role}:${row.country_code}`).sort()).toEqual([
      `buyer:${market.code}`,
      `seller:${market.code}`,
    ]);
    const buyers = parties.filter((row) => row.user_id === buyer.id);
    expect(buyers[0], "MSD-1: the sender has seen what they sent").toMatchObject({
      last_seen_seq: 1,
      archived_at: null,
    });
    expect(
      parties.find((row) => row.user_id === seller.id),
      "MSD-1: the other party has seen nothing",
    ).toMatchObject({ last_seen_seq: 0, archived_at: null });

    const messages = await adminClient()
      .from("messages")
      .select("*")
      .eq("conversation_id", conversation);
    expect(messages.error).toBeNull();
    expect(messages.data).toHaveLength(1);
    expect(messages.data?.[0]).toMatchObject({
      id: answer.body["message"],
      seq: 1,
      sender_id: buyer.id,
      body: words,
      state: "pending",
      author_kind: "person",
      country_code: market.code,
    });
    expect((await stored(buyer)).dials, "MSD-1: one count of each dial").toEqual([
      "conversation_open=1",
      "message_send=1",
    ]);
  });

  test("MSD-2 the same client id sent twice stores one message: the second answer is the first with replay true, and the retry spent a send", async ({
    request,
  }) => {
    const { buyer, ad } = await scene({ open: true });
    const clientId = randomUUID();
    const body = { listing: ad.publicId, client_id: clientId, text: "One message, sent twice" };
    const first = await send(request, buyer, body);
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(first.body["replay"]).toBe(false);
    const again = await send(request, buyer, body);
    expect(again.status, JSON.stringify(again.body)).toBe(200);
    expect(again.body).toEqual({ ...first.body, replay: true });
    const byConversation = await send(request, buyer, {
      conversation: first.body["conversation"],
      client_id: clientId,
      text: "One message, sent twice",
    });
    expect(byConversation.body, "MSD-2: the same id by the conversation").toEqual(again.body);

    const kept = await stored(buyer);
    expect(kept.conversations, "MSD-2: one conversation").toBe(1);
    expect(kept.messages, "MSD-2: one message").toBe(1);
    expect(kept.dials, "MSD-2: the conversation once, each call a send").toEqual([
      "conversation_open=1",
      "message_send=3",
    ]);
  });

  test("MSD-3 a stranger reads conversationNotFound from the doors and the route for a real conversation, the same words as for one that does not exist, and lists nothing", async ({
    request,
  }) => {
    const { buyer, seller, ad } = await scene({ open: true });
    const made = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Hello from the buyer",
    });
    expect(made.status, JSON.stringify(made.body)).toBe(200);
    const real = text(made.body["conversation"], "MSD-3: the conversation");
    const missing = randomUUID();
    const stranger = await freshMember();
    const as = await asPerson(stranger);

    const doors: Array<[string, (id: string) => Promise<{ data: unknown; error: string | null }>]> =
      [
        [
          "conversation_messages",
          (id) =>
            as.rpc("conversation_messages", { p_conversation: id, p_after_seq: 0, p_limit: 100 }),
        ],
        [
          "conversation_seen",
          (id) => as.rpc("conversation_seen", { p_conversation: id, p_seq: 1 }),
        ],
        [
          "conversation_archive",
          (id) => as.rpc("conversation_archive", { p_conversation: id, p_archived: true }),
        ],
      ];
    for (const [name, call] of doors) {
      const ofReal = await call(real);
      const ofMissing = await call(missing);
      expect(ofReal.error, `MSD-3: ${name} of a real conversation`).toContain(
        "conversationNotFound",
      );
      expect(ofMissing.error, `MSD-3: ${name} of one that does not exist`).toContain(
        "conversationNotFound",
      );
      expect(ofReal.data, `MSD-3: ${name} gave a stranger no data`).toBeNull();
      expect(ofReal.error, `MSD-3: ${name} says the same for both`).toBe(
        ofMissing.error?.split(missing).join(real),
      );
    }

    const sentToReal = await send(request, stranger, {
      conversation: real,
      client_id: randomUUID(),
      text: "Let me in",
    });
    const sentToMissing = await send(request, stranger, {
      conversation: missing,
      client_id: randomUUID(),
      text: "Let me in",
    });
    expect(sentToReal, "MSD-3: the route for a real conversation").toEqual({
      status: 404,
      body: { error: "conversationNotFound" },
    });
    expect(sentToMissing, "MSD-3: the route for one that does not exist").toEqual(sentToReal);

    for (const role of ["buyer", "seller"]) {
      const list = payloadOf(
        await as.rpc("my_conversations", {
          p_role: role,
          p_archived: false,
          p_before: null,
          p_before_id: null,
          p_limit: 50,
        }),
        `MSD-3: my_conversations as ${role}`,
      );
      expect(list, `MSD-3: a stranger lists nothing as ${role}`).toEqual({ rows: [], more: false });
    }
    // The control: the buyer and the seller, the two parties, are answered.
    for (const party of [buyer, seller]) {
      const read = await (
        await asPerson(party)
      ).rpc("conversation_messages", { p_conversation: real, p_after_seq: 0, p_limit: 100 });
      expect(read.error, "MSD-3: a party reads its own conversation").toBeNull();
    }
    expect(await stored(stranger), "MSD-3: the stranger's tries wrote nothing").toMatchObject({
      conversations: 0,
      messages: 0,
    });
  });

  test("MSD-4 the seller does not read the buyer's pending message and sees nothing unread; the buyer reads his own with its state; a delivered one reads in full, a hidden one that was delivered first without its words, and a hidden one that never was delivered not at all", async ({
    request,
  }) => {
    const { buyer, seller, ad } = await scene({ open: true });
    const words = `Pending words ${randomBytes(4).toString("hex")}`;
    const made = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: words,
    });
    expect(made.status, JSON.stringify(made.body)).toBe(200);
    const conversation = text(made.body["conversation"], "MSD-4: the conversation");
    const asBuyer = await asPerson(buyer);
    const asSeller = await asPerson(seller);
    const read = (who: typeof asBuyer) =>
      who.rpc("conversation_messages", {
        p_conversation: conversation,
        p_after_seq: 0,
        p_limit: 100,
      });
    const list = (who: typeof asBuyer, role: string) =>
      who.rpc("my_conversations", {
        p_role: role,
        p_archived: false,
        p_before: null,
        p_before_id: null,
        p_limit: 50,
      });

    const sellersView = payloadOf(await read(asSeller), "MSD-4: the seller reads");
    expect(sellersView["messages"], "MSD-4: the seller reads nothing of a pending message").toEqual(
      [],
    );
    expect(sellersView["open"], "MSD-4: the gate would let the seller write").toBe(true);
    const sellersList = rowsOf(
      payloadOf(await list(asSeller, "seller"), "MSD-4: the seller's list")["rows"],
      "MSD-4: the seller's rows",
    );
    expect(sellersList).toHaveLength(1);
    expect(sellersList[0]).toMatchObject({
      conversation,
      listing: ad.publicId,
      unread: 0,
      archived: false,
    });
    expect(JSON.stringify(sellersList), "MSD-4: no person's id in the list").not.toContain(
      buyer.id,
    );

    const buyersView = payloadOf(await read(asBuyer), "MSD-4: the buyer reads");
    const own = rowsOf(buyersView["messages"], "MSD-4: the buyer's messages");
    expect(own).toHaveLength(1);
    expect(own[0]).toMatchObject({ seq: 1, mine: true, body: words, state: "pending" });
    const buyersList = rowsOf(
      payloadOf(await list(asBuyer, "buyer"), "MSD-4: the buyer's list")["rows"],
      "MSD-4: the buyer's rows",
    );
    expect(buyersList[0]).toMatchObject({ conversation, listing: ad.publicId, unread: 0 });
    expect(JSON.stringify(buyersList), "MSD-4: no person's id in the list").not.toContain(
      seller.id,
    );

    // What the judge writes, written on this scratch row: one delivered, one delivered and then hidden
    // (a message the other person read and that was later hidden), one hidden before any delivery (INC-1670).
    for (const sentText of ["A second message", "A third message"]) {
      const next = await send(request, buyer, {
        conversation,
        client_id: randomUUID(),
        text: sentText,
      });
      expect(next.status, JSON.stringify(next.body)).toBe(200);
    }
    const now = new Date().toISOString();
    const delivered = await adminClient()
      .from("messages")
      .update({ state: "delivered", delivered_at: now })
      .eq("conversation_id", conversation)
      .eq("seq", 1);
    expect(delivered.error, "MSD-4: marking the first delivered").toBeNull();
    const hidden = await adminClient()
      .from("messages")
      .update({ state: "hidden", delivered_at: now, hidden_at: now })
      .eq("conversation_id", conversation)
      .eq("seq", 2);
    expect(hidden.error, "MSD-4: marking the second hidden after its delivery").toBeNull();
    const neverRead = await adminClient()
      .from("messages")
      .update({ state: "hidden", hidden_at: now })
      .eq("conversation_id", conversation)
      .eq("seq", 3);
    expect(neverRead.error, "MSD-4: marking the third hidden before any delivery").toBeNull();

    const afterJudge = rowsOf(
      payloadOf(await read(asSeller), "MSD-4: the seller reads again")["messages"],
      "MSD-4: the seller's messages",
    );
    expect(
      afterJudge.map((row) => row["seq"]),
      "MSD-4: a hidden message never delivered is not listed to the other person",
    ).toEqual([1, 2]);
    expect(afterJudge[0]).toMatchObject({ seq: 1, mine: false, body: words, state: "delivered" });
    expect(afterJudge[1], "MSD-4: a hidden message reads as its number and state alone").toEqual({
      seq: 2,
      state: "hidden",
    });
    const unread = rowsOf(
      payloadOf(await list(asSeller, "seller"), "MSD-4: the seller's list again")["rows"],
      "MSD-4: the rows again",
    );
    expect(unread[0], "MSD-4: the one delivered message is unread").toMatchObject({ unread: 1 });
  });

  test("MSD-5 each gate refuses and writes nothing: the market closed, an ad sold over 30 days ago, a person who owes Terms; the same send is stored once each is cleared", async ({
    request,
  }) => {
    const { market, buyer, placed, ad } = await scene({ open: false });
    const send1 = (listing: string) =>
      send(request, buyer, { listing, client_id: randomUUID(), text: "Is it still there?" });

    const closed = await send1(ad.publicId);
    expect(closed, "MSD-5: the market's messages are off").toEqual({
      status: 422,
      body: { error: "messagingClosed" },
    });
    expect(await stored(buyer), "MSD-5: nothing written, no dial spent").toEqual(NOTHING);
    await switchMessages(market.code, true);

    const old = await adOf(placed, market.code);
    const sold = await updateListingRow(
      old.id,
      { status: "sold", sold_at: new Date(Date.now() - 31 * 86_400_000).toISOString() },
      { tag: "msd" },
    );
    expect(sold, "MSD-5: the ad was sold").not.toBeNull();
    const gone = await send1(old.publicId);
    expect(gone, "MSD-5: an ad sold over 30 days ago").toEqual({
      status: 422,
      body: { error: "listingNotAvailable" },
    });
    expect(await stored(buyer), "MSD-5: nothing written, no dial spent").toEqual(NOTHING);

    const kind = `e2e-acc-u${buyer.id.replace(/-/g, "")}`;
    kinds.push(kind);
    const document = await seedLegalDocument("msd", kind, null);
    const version = await seedLegalVersion("msd", {
      document_id: document,
      version: 1,
      status: "published",
      label: `e2e ${randomBytes(4).toString("hex")}`,
      body_en: "Terms owed",
      body_am: "Terms owed",
      changelog: "first version",
      material: false,
      effective_at: new Date(Date.now() - 60_000).toISOString(),
      published_at: new Date(Date.now() - 60_000).toISOString(),
      settings_snapshot: {},
    });
    const owes = await send1(ad.publicId);
    expect(owes, "MSD-5: a person who owes Terms").toEqual({
      status: 422,
      body: { error: "acceptanceRequired" },
    });
    expect(await stored(buyer), "MSD-5: nothing written, no dial spent").toEqual(NOTHING);

    const accepted = await (
      await asPerson(buyer)
    ).rpc("accept_legal", { p_version_ids: [version.id], p_language: "en", p_adult: true });
    expect(accepted.error, "MSD-5: the person accepts").toBeNull();
    const cleared = await send1(ad.publicId);
    expect(
      cleared.status,
      `MSD-5: once cleared the send is stored: ${JSON.stringify(cleared.body)}`,
    ).toBe(200);
    expect(await stored(buyer), "MSD-5: now one conversation and one message").toMatchObject({
      conversations: 1,
      messages: 1,
    });
  });

  test("MSD-6 the seller's own ad answers ownListing and writes nothing; a signed-out call answers 401", async ({
    request,
  }) => {
    const { seller, ad } = await scene({ open: true });
    const own = await send(request, seller, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Writing to myself",
    });
    expect(own, "MSD-6: the route").toEqual({ status: 422, body: { error: "ownListing" } });
    const kept = await adminClient().from("conversations").select("id").eq("listing_id", ad.id);
    expect(kept.error).toBeNull();
    expect(kept.data, "MSD-6: no conversation of the ad").toEqual([]);
    expect(await stored(seller), "MSD-6: nothing written, no dial spent").toEqual(NOTHING);

    const anonymous = await request.post(SEND, {
      data: { listing: ad.publicId, client_id: randomUUID(), text: "Hello" },
    });
    expect(anonymous.status(), "MSD-6: signed out").toBe(401);
    const none = await adminClient().from("conversations").select("id").eq("listing_id", ad.id);
    expect(none.error, "MSD-6: reading the ad's conversations").toBeNull();
    expect(none.data, "MSD-6: a signed-out call wrote nothing").toEqual([]);
  });

  test("MSD-7 a message the route refuses (a link that is not ours) stores nothing and spends no dial, and the same words without the link are stored", async ({
    request,
  }) => {
    const { buyer, ad } = await scene({ open: true });
    for (const text of [
      "See https://example.org/pay",
      "see www.example.org now",
      "write to me at sellername.com",
    ]) {
      const refused = await send(request, buyer, {
        listing: ad.publicId,
        client_id: randomUUID(),
        text,
      });
      expect(refused, `MSD-7: "${text}"`).toEqual({
        status: 422,
        body: { error: "linkNotAllowed" },
      });
    }
    expect(await stored(buyer), "MSD-7: nothing written, no dial spent").toEqual(NOTHING);

    const ours = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Is this the ad https://ethio.com/ads/abc?",
    });
    expect(
      ours.status,
      `MSD-7: a link to our own page is a message: ${JSON.stringify(ours.body)}`,
    ).toBe(200);
    expect(await stored(buyer), "MSD-7: the stored one spent its dials").toEqual({
      conversations: 1,
      messages: 1,
      dials: ["conversation_open=1", "message_send=1"],
    });
  });

  test("MSD-8 conversation_seen and conversation_archive change only the caller's own party row", async ({
    request,
  }) => {
    const { buyer, seller, ad } = await scene({ open: true });
    const conversation = text(
      (await send(request, buyer, { listing: ad.publicId, client_id: randomUUID(), text: "First" }))
        .body["conversation"],
      "MSD-8: the conversation",
    );
    const second = await send(request, buyer, {
      conversation,
      client_id: randomUUID(),
      text: "Second",
    });
    expect(second.status, JSON.stringify(second.body)).toBe(200);
    const asSeller = await asPerson(seller);
    const row = async (who: TestUser) => {
      const found = (await partiesOf(conversation)).find((party) => party.user_id === who.id);
      if (found === undefined) throw new Error("[e2e:msd] MSD-8: a party row is missing");
      return found;
    };
    expect(await row(buyer)).toMatchObject({ last_seen_seq: 2, archived_at: null });
    expect(await row(seller)).toMatchObject({ last_seen_seq: 0, archived_at: null });

    const seen = doorAnswer(
      await asSeller.rpc("conversation_seen", { p_conversation: conversation, p_seq: 1 }),
      "MSD-8: seen 1",
    );
    expect(seen).toEqual({ ok: true, last_seen_seq: 1 });
    expect(await row(seller), "MSD-8: the caller's row rose").toMatchObject({ last_seen_seq: 1 });
    expect(await row(buyer), "MSD-8: the other row did not move").toMatchObject({
      last_seen_seq: 2,
    });
    const lower = doorAnswer(
      await asSeller.rpc("conversation_seen", { p_conversation: conversation, p_seq: 0 }),
      "MSD-8: seen 0",
    );
    expect(lower, "MSD-8: it never falls").toEqual({ ok: true, last_seen_seq: 1 });
    const capped = doorAnswer(
      await asSeller.rpc("conversation_seen", { p_conversation: conversation, p_seq: 99 }),
      "MSD-8: seen 99",
    );
    expect(capped, "MSD-8: it is capped at the conversation's last number").toEqual({
      ok: true,
      last_seen_seq: 2,
    });

    const archived = doorAnswer(
      await asSeller.rpc("conversation_archive", {
        p_conversation: conversation,
        p_archived: true,
      }),
      "MSD-8: archive",
    );
    expect(archived).toEqual({ ok: true, archived: true });
    expect((await row(seller)).archived_at, "MSD-8: the caller's row is archived").not.toBeNull();
    expect((await row(buyer)).archived_at, "MSD-8: the other row is not").toBeNull();
    const same = await asSeller.rpc("conversation_archive", {
      p_conversation: conversation,
      p_archived: true,
    });
    expect(same.error, "MSD-8: the same value changes nothing").toContain("nothingChanged");

    const listed = (
      who: Awaited<ReturnType<typeof asPerson>>,
      role: string,
      archivedList: boolean,
    ) =>
      who.rpc("my_conversations", {
        p_role: role,
        p_archived: archivedList,
        p_before: null,
        p_before_id: null,
        p_limit: 50,
      });
    const inArchive = rowsOf(
      payloadOf(await listed(asSeller, "seller", true), "MSD-8: archived list")["rows"],
      "MSD-8: archived rows",
    );
    const inInbox = rowsOf(
      payloadOf(await listed(asSeller, "seller", false), "MSD-8: inbox")["rows"],
      "MSD-8: inbox rows",
    );
    expect(inArchive.map((item) => item["conversation"])).toEqual([conversation]);
    expect(inInbox, "MSD-8: the archived one left the inbox").toEqual([]);
    const buyersInbox = rowsOf(
      payloadOf(await listed(await asPerson(buyer), "buyer", false), "MSD-8: the buyer's inbox")[
        "rows"
      ],
      "MSD-8: the buyer's rows",
    );
    expect(
      buyersInbox.map((item) => item["conversation"]),
      "MSD-8: the buyer's inbox is unchanged",
    ).toEqual([conversation]);

    const restored = doorAnswer(
      await asSeller.rpc("conversation_archive", {
        p_conversation: conversation,
        p_archived: false,
      }),
      "MSD-8: unarchive",
    );
    expect(restored).toEqual({ ok: true, archived: false });
    expect((await row(seller)).archived_at, "MSD-8: the caller's row is back").toBeNull();
  });

  /** Marks one message delivered on the scratch row, as the judge writes a pass. */
  async function deliver(conversation: string, seq: number) {
    const written = await adminClient()
      .from("messages")
      .update({ state: "delivered", delivered_at: new Date().toISOString() })
      .eq("conversation_id", conversation)
      .eq("seq", seq);
    expect(written.error, `marking message ${seq} delivered`).toBeNull();
  }

  /** The unread messages `my_unseen` counts for a person, on the buying and the selling panel. */
  async function unreadOf(person: TestUser, what: string) {
    const answer = payloadOf(await (await asPerson(person)).rpc("my_unseen"), what);
    const panels = rowOf(answer["panels"], `${what}: the panels`);
    return {
      buying: rowOf(panels["account"], `${what}: the account panel`)["messages"],
      selling: rowOf(panels["selling"], `${what}: the selling panel`)["messages"],
    };
  }

  test("MRD-1 the unread counts of both panels follow what was delivered and not yet seen", async ({
    request,
  }) => {
    const { buyer, seller, ad } = await scene({ open: true });
    const first = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Is it still available?",
    });
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    const conversation = text(first.body["conversation"], "MRD-1: the conversation");
    expect(
      await unreadOf(seller, "MRD-1 pending"),
      "MRD-1: a waiting message counts no one",
    ).toEqual({ buying: 0, selling: 0 });
    await deliver(conversation, 1);
    expect(await unreadOf(seller, "MRD-1 delivered"), "MRD-1: the seller's selling panel").toEqual({
      buying: 0,
      selling: 1,
    });
    expect(await unreadOf(buyer, "MRD-1 own"), "MRD-1: the sender's own message").toEqual({
      buying: 0,
      selling: 0,
    });

    const answer = await send(request, seller, {
      conversation,
      client_id: randomUUID(),
      text: "Yes, it is.",
    });
    expect(answer.status, JSON.stringify(answer.body)).toBe(200);
    await deliver(conversation, 2);
    expect(await unreadOf(buyer, "MRD-1 answered"), "MRD-1: the buyer's account panel").toEqual({
      buying: 1,
      selling: 0,
    });
    expect(
      await unreadOf(seller, "MRD-1 wrote"),
      "MRD-1: the seller has seen what they read",
    ).toEqual({ buying: 0, selling: 0 });
    doorAnswer(
      await (
        await asPerson(buyer)
      ).rpc("conversation_seen", {
        p_conversation: conversation,
        p_seq: 2,
      }),
      "MRD-1: the buyer reads",
    );
    expect(await unreadOf(buyer, "MRD-1 seen"), "MRD-1: nothing left unread").toEqual({
      buying: 0,
      selling: 0,
    });
  });

  test("MRD-2 listing_messaging answers a visitor, the owner and a buyer each what is theirs", async ({
    request,
  }) => {
    const { market, buyer, seller, ad } = await scene({ open: true });
    const visitor = await asAnonymous();
    const messagingOf = async (who: RestCaller, listing: string, what: string) =>
      payloadOf(await who.rpc("listing_messaging", { p_listing: listing }), what);
    const asSeller = await asPerson(seller);
    const asBuyer = await asPerson(buyer);

    // Nobody is away; `closed` is null while open, and the one neutral code when an ad there is shut.
    const open = { open: true, away_until: null, closed: null };
    expect(await messagingOf(visitor, ad.publicId, "MRD-2 visitor")).toEqual(open);
    expect(await messagingOf(asSeller, ad.publicId, "MRD-2 owner")).toEqual({
      ...open,
      own: true,
      conversation: null,
    });
    expect(await messagingOf(asBuyer, ad.publicId, "MRD-2 buyer")).toEqual({
      ...open,
      own: false,
      conversation: null,
    });

    const sent = await send(request, buyer, {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Hello",
    });
    expect(sent.status, JSON.stringify(sent.body)).toBe(200);
    expect(await messagingOf(asBuyer, ad.publicId, "MRD-2 buyer after")).toEqual({
      ...open,
      own: false,
      conversation: sent.body["conversation"],
    });

    // An ad that is not there, and a market whose messages are off, both answer closed.
    const shut = { open: false, away_until: null };
    expect(await messagingOf(visitor, "2345678923", "MRD-2 no ad")).toEqual({
      ...shut,
      closed: null,
    });
    await switchMessages(market.code, false);
    expect(await messagingOf(visitor, ad.publicId, "MRD-2 market off")).toEqual({
      ...shut,
      closed: "blocked",
    });
  });

  /** The automatic messages of a conversation. */
  async function autoOf(conversation: string, what: string) {
    const read = await adminClient()
      .from("messages")
      .select("seq, sender_id, body, state, author_kind")
      .eq("conversation_id", conversation)
      .eq("author_kind", "auto")
      .order("seq", { ascending: true });
    expect(read.error, `${what}: reading the automatic messages`).toBeNull();
    return read.data ?? [];
  }

  test("MRD-3 a starter on a first message is answered once, from the ad's own fields", async ({
    request,
  }) => {
    const { market, buyer, seller, placed, ad } = await scene({ open: true });
    const first = {
      listing: ad.publicId,
      client_id: randomUUID(),
      text: "Is it still available?",
      starter: "still_available",
    };
    const sent = await send(request, buyer, first);
    expect(sent.status, `MRD-3: the first message ${JSON.stringify(sent.body)}`).toBe(200);
    const conversation = text(sent.body["conversation"], "MRD-3: the conversation");
    const answered = [
      {
        seq: 2,
        sender_id: seller.id,
        body: en["post.review.yes"],
        state: "delivered",
        author_kind: "auto",
      },
    ];
    expect(await autoOf(conversation, "MRD-3"), "MRD-3: answered").toEqual(answered);

    // The same message again, and a second message about the same ad, are answered no more.
    expect((await send(request, buyer, first)).status, "MRD-3: the replay").toBe(200);
    const later = await send(request, buyer, { ...first, client_id: randomUUID() });
    expect(later.status, `MRD-3: a later message ${JSON.stringify(later.body)}`).toBe(200);
    expect(await autoOf(conversation, "MRD-3 after"), "MRD-3: once").toEqual(answered);

    // Where it is: the ad's city by name, about another ad of the seller's. The ad's public read names a
    // place only where the country and its anchor are active, and a scratch market is born with neither.
    const anchor = await anchorOf(market.code);
    const openAnchor = await adminClient()
      .from("locations")
      .update({ is_active: true })
      .eq("id", anchor.id);
    expect(openAnchor.error, "MRD-3: opening the scratch anchor").toBeNull();
    const openCountry = await adminClient()
      .from("countries")
      .update({ is_active: true })
      .eq("code", market.code);
    expect(openCountry.error, "MRD-3: opening the scratch country").toBeNull();
    const other = await adOf(placed, market.code);
    const where = await send(request, buyer, {
      listing: other.publicId,
      client_id: randomUUID(),
      text: "Where is it?",
      starter: "where_is_it",
    });
    expect(where.status, `MRD-3: where ${JSON.stringify(where.body)}`).toBe(200);
    const city = await adminClient()
      .from("locations")
      .select("name_en")
      .eq("id", placed.cityId)
      .single();
    expect(city.error, "MRD-3: reading the city's name").toBeNull();
    expect(
      await autoOf(text(where.body["conversation"], "MRD-3: where"), "MRD-3 where"),
      "MRD-3: the city, never a pin",
    ).toMatchObject([{ body: city.data?.name_en }]);
  });

  test("MKF-1 a market's feature off refuses a first message and on admits it", async ({
    request,
  }) => {
    const { market, buyer, ad } = await scene({ open: false });
    const first = { listing: ad.publicId, client_id: randomUUID(), text: "Is it there?" };
    expect(await send(request, buyer, first), "MKF-1: off").toEqual({
      status: 422,
      body: { error: "messagingClosed" },
    });
    expect(await stored(buyer), "MKF-1: nothing written, no dial spent").toEqual(NOTHING);

    await switchMessages(market.code, true);
    const on = await send(request, buyer, first);
    expect(on.status, `MKF-1: on ${JSON.stringify(on.body)}`).toBe(200);
  });

  test("PCT-1 a preferred channel that is not shown is refused and a shown one leads the reveal", async () => {
    const { market, seller, buyer, ad } = await scene({ open: true });
    // An edit rechecks the ad's place against the open places; a scratch market is born closed.
    const anchor = await anchorOf(market.code);
    const openAnchor = await adminClient()
      .from("locations")
      .update({ is_active: true })
      .eq("id", anchor.id);
    expect(openAnchor.error, "PCT-1: opening the scratch anchor").toBeNull();
    const openCountry = await adminClient()
      .from("countries")
      .update({ is_active: true })
      .eq("code", market.code);
    expect(openCountry.error, "PCT-1: opening the scratch country").toBeNull();
    const owner = await asPerson(seller);
    const channels = {
      messages: true,
      phone: { show: true, value: "+251911000001" },
      phone2: { show: false, value: "+251911000002" },
      telegram: { show: true, value: "@scratch_seller" },
    };
    const save = (preferred: string) =>
      owner.rpc("edit_my_listing", {
        p_listing_id: ad.id,
        p_changes: { contact_pref: { ...channels, preferred } },
      });
    const prefOf = async () => {
      const read = await adminClient()
        .from("listings")
        .select("contact_pref")
        .eq("id", ad.id)
        .single();
      expect(read.error, "PCT-1: reading the choice").toBeNull();
      return read.data?.contact_pref;
    };
    const before = await prefOf();
    doorRefusal(await save("phone2"), "preferredNotShown", "PCT-1: a channel not shown");
    expect(await prefOf(), "PCT-1: nothing was saved").toEqual(before);

    doorAnswer(await save("telegram"), "PCT-1: a shown channel");
    const reveal = doorAnswer(
      await (await asPerson(buyer)).rpc("reveal_listing_contact", { p_public_id: ad.publicId }),
      "PCT-1: the reveal",
    );
    expect(reveal["preferred"], "PCT-1: named").toBe("telegram");
    expect(reveal["order"], "PCT-1: the preferred one first").toEqual(["telegram", "phone"]);
  });
});
