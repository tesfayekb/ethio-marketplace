import { randomBytes, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { seedScratchChain } from "./helpers/locations";
import {
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { passwordGrant } from "./helpers/session";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 B2 — A MESSAGE IS JUDGED BEFORE THE OTHER PERSON READS IT, ON SCRATCH ROWS (MSJ-4..6).
 *
 * Every test makes its own scratch market (switched on for messages), place, seller, buyer and ads, all
 * fresh accounts, and the route is called over HTTP as a browser's client calls it (a bearer and a JSON
 * body); `reapScreening` takes the rows away after the test, the message jobs first
 * (`scratch-market-rows.ts`).
 *
 * WHAT IS NOT HERE, AND WHY (the report's proof lines). A judged message's verdict (MSJ-1 a message that
 * passes is read by the other person as delivered; MSJ-2 a hidden message is not read by the other person
 * and its sender reads its code; MSJ-3 the judge did not answer and both people have written, so the
 * message is delivered) is APPEND-ONLY: a message's verdict names no ad, so no delete is ever allowed
 * (`screening_verdicts_final`), and a scratch test that made one could never remove it (rule 00's
 * scratch law). Those three outcomes are held by the migrations' own proofs under a rollback (the
 * verdict outcomes, `message_fallback`'s three answers) and by MJA-1 to MJA-10 at the route. The state
 * a delivered message carries is written here on the scratch row itself, as the judge writes it
 * (MSD-4 does the same).
 */

const SEND = "/api/messages/send";

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function rowOf(value: unknown, what: string): Row {
  if (!isRow(value)) throw new Error(`[e2e:msj] ${what}: not an object: ${JSON.stringify(value)}`);
  return value;
}

function rowsOf(value: unknown, what: string): Row[] {
  if (!Array.isArray(value))
    throw new Error(`[e2e:msj] ${what}: not a list: ${JSON.stringify(value)}`);
  return value.map((item) => rowOf(item, what));
}

function text(value: unknown, what: string): string {
  if (typeof value !== "string" || value === "")
    throw new Error(`[e2e:msj] ${what}: not a text: ${JSON.stringify(value)}`);
  return value;
}

/** A door's answer when it said yes, read whole (the error is null and the payload is an object). */
function payloadOf(call: { data: unknown; error: string | null }, what: string): Row {
  if (call.error !== null) throw new Error(`[e2e:msj] ${what}: refused: ${call.error}`);
  return rowOf(call.data, what);
}

test.describe("MESSAGES — judged before the other person reads (stage 3, b2)", () => {
  const reap = screeningReap();

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  /** A scratch market open for messages, a place in it, a seller, a buyer and `ads` live ads of the seller's. */
  async function scene(ads: number) {
    const market = await scratchMarket();
    reap.markets.push(market);
    const opened = await adminClient()
      .from("markets")
      .update({ messaging_open: true })
      .eq("country_code", market.code);
    expect(opened.error, "switching the scratch market's messages on").toBeNull();
    const seller = await scratchFreshSeller(reap);
    // The buyer needs a public name too: the gate refuses a sender with none (DEC-669).
    const buyer = await scratchFreshSeller(reap);
    const chain = await seedScratchChain(market.code);
    reap.regions.push(String(chain.region.slug));
    const placed = { ...seller, cityId: String(chain.city.id) };
    const listed: string[] = [];
    for (let index = 0; index < ads; index += 1) {
      const id = await seedAd(reap, placed, "active", { home_country_code: market.code });
      const read = await adminClient().from("listings").select("public_id").eq("id", id).single();
      expect(read.error, "reading the ad's public id").toBeNull();
      listed.push(text(read.data?.public_id, "the ad's public id"));
    }
    return { market, seller, buyer, ads: listed };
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

  /** A message the route stored, its id read back (the route answers the conversation and the seq). */
  async function messageOf(answer: { body: Row }, what: string) {
    const conversation = text(answer.body["conversation"], `${what}: the conversation`);
    const seq = answer.body["seq"];
    expect(typeof seq, `${what}: the seq`).toBe("number");
    const read = await adminClient()
      .from("messages")
      .select("id, state, judged_at, hidden_code")
      .eq("conversation_id", conversation)
      .eq("seq", Number(seq))
      .single();
    expect(read.error, `${what}: reading the stored message`).toBeNull();
    return { conversation, id: text(read.data?.id, `${what}: the message`), row: read.data };
  }

  /** What the judge writes for a message it let through, written on this scratch row itself. */
  async function deliver(message: string) {
    const written = await adminClient()
      .from("messages")
      .update({ state: "delivered", delivered_at: new Date().toISOString() })
      .eq("id", message);
    expect(written.error, "marking a scratch message delivered").toBeNull();
  }

  test("MSJ-4 a new account's message is judged at once and, with no answer from the judge, waits pending even when both people have already written; the other person reads nothing of it", async ({
    request,
  }) => {
    const { seller, buyer, ads } = await scene(1);
    const first = await send(request, buyer, {
      listing: ads[0],
      client_id: randomUUID(),
      text: `Is it still available? ${randomBytes(4).toString("hex")}`,
    });
    expect(first.status, `MSJ-4: the first message ${JSON.stringify(first.body)}`).toBe(200);
    expect(first.body).toMatchObject({ ok: true, seq: 1, state: "pending", replay: false });
    const one = await messageOf(first, "MSJ-4 first");
    await deliver(one.id);

    // The seller answers: the second message of the conversation, then delivered the same way.
    const second = await send(request, seller, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Yes, it is. ${randomBytes(4).toString("hex")}`,
    });
    expect(second.status, `MSJ-4: the answer ${JSON.stringify(second.body)}`).toBe(200);
    expect(second.body).toMatchObject({ ok: true, seq: 2 });
    await deliver((await messageOf(second, "MSJ-4 second")).id);

    // Both people have now a delivered message in the conversation; the buyer's account is new.
    const third = await send(request, buyer, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Can I see it tomorrow? ${randomBytes(4).toString("hex")}`,
    });
    expect(third.status, `MSJ-4: the third message ${JSON.stringify(third.body)}`).toBe(200);
    expect(third.body, "MSJ-4: a new account's message waits").toMatchObject({
      ok: true,
      seq: 3,
      state: "pending",
      replay: false,
    });
    expect(third.body["code"], "MSJ-4: a waiting message tells no code").toBeUndefined();
    const stored = await messageOf(third, "MSJ-4 third");
    expect(stored.row?.state, "MSJ-4: the stored state").toBe("pending");
    expect(stored.row?.judged_at, "MSJ-4: nothing was judged").toBeNull();

    // The seller reads the two delivered messages and nothing of the waiting one.
    const read = payloadOf(
      await (
        await asPerson(seller)
      ).rpc("conversation_messages", {
        p_conversation: one.conversation,
        p_after_seq: 0,
        p_limit: 100,
      }),
      "MSJ-4: the seller reads",
    );
    const seen = rowsOf(read["messages"], "MSJ-4: the seller's messages");
    expect(seen.map((row) => row["seq"])).toEqual([1, 2]);
    expect(seen.every((row) => row["state"] === "delivered")).toBe(true);
  });

  test("MSJ-5 two delivered messages of one conversation write one notice for the receiver, which names the conversation and carries none of the words", async ({
    request,
  }) => {
    const { seller, buyer, ads } = await scene(1);
    const words = `Notice probe ${randomBytes(6).toString("hex")}`;
    const first = await send(request, buyer, {
      listing: ads[0],
      client_id: randomUUID(),
      text: `${words} one`,
    });
    expect(first.status, `MSJ-5: the first message ${JSON.stringify(first.body)}`).toBe(200);
    const one = await messageOf(first, "MSJ-5 first");
    const second = await send(request, buyer, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `${words} two`,
    });
    expect(second.status, `MSJ-5: the second message ${JSON.stringify(second.body)}`).toBe(200);
    const two = await messageOf(second, "MSJ-5 second");
    await deliver(one.id);
    await deliver(two.id);

    // The delivery's own step, as the judge and the fallback call it (service only): one notice for the
    // first message, none for the second while the first is unseen.
    const db = adminClient();
    const written = await db.rpc("message_notify_received", { p_message: one.id });
    expect(written.error, "MSJ-5: the first delivery's notice").toBeNull();
    expect(typeof written.data, "MSJ-5: the first message writes a notice").toBe("string");
    const again = await db.rpc("message_notify_received", { p_message: two.id });
    expect(again.error, "MSJ-5: the second delivery's call").toBeNull();
    expect(
      again.data,
      "MSJ-5: the second message writes none while the first is unseen",
    ).toBeNull();

    const notices = await db
      .from("notices")
      .select("user_id, event, facts")
      .eq("event", "messages.received_selling")
      .eq("user_id", seller.id);
    expect(notices.error, "MSJ-5: reading the seller's notices").toBeNull();
    expect(notices.data).toHaveLength(1);
    const facts = JSON.stringify(notices.data?.[0]?.facts);
    expect(facts, "MSJ-5: the notice names the conversation").toContain(one.conversation);
    expect(facts, "MSJ-5: the notice carries none of the words").not.toContain(words);
    const sent = await db
      .from("notices")
      .select("id")
      .in("event", ["messages.received_buying", "messages.received_selling"])
      .eq("user_id", buyer.id);
    expect(sent.error, "MSJ-5: reading the sender's notices").toBeNull();
    expect(sent.data, "MSJ-5: the sender gets none of its own").toEqual([]);
  });

  test("MSJ-6 a person's conversations page one at a time through two conversations of the same time, each once and in the one order, and a page start with only one half is refused", async ({
    request,
  }) => {
    const { buyer, ads } = await scene(2);
    const conversations: string[] = [];
    for (const listing of ads) {
      const sent = await send(request, buyer, {
        listing,
        client_id: randomUUID(),
        text: `A first message ${randomBytes(4).toString("hex")}`,
      });
      expect(sent.status, `MSJ-6: a first message ${JSON.stringify(sent.body)}`).toBe(200);
      conversations.push(text(sent.body["conversation"], "MSJ-6: the conversation"));
    }
    // The same time on both (the store stamps each one's own): the tie the page start's id breaks.
    const tied = await adminClient()
      .from("conversations")
      .update({ last_message_at: "2026-12-01T10:00:00.000Z" })
      .in("id", conversations);
    expect(tied.error, "MSJ-6: giving both conversations the same time").toBeNull();

    const asBuyer = await asPerson(buyer);
    const page = (before: string | null, beforeId: string | null) =>
      asBuyer.rpc("my_conversations", {
        p_role: "buyer",
        p_archived: false,
        p_before: before,
        p_before_id: beforeId,
        p_limit: 1,
      });
    const firstPage = payloadOf(await page(null, null), "MSJ-6: the first page");
    const firstRows = rowsOf(firstPage["rows"], "MSJ-6: the first page's rows");
    expect(firstRows, "MSJ-6: one row on the first page").toHaveLength(1);
    expect(firstPage["more"], "MSJ-6: a further page is there").toBe(true);
    const start = firstRows[0];
    const secondPage = payloadOf(
      await page(
        text(start?.["last_message_at"], "MSJ-6: the time"),
        text(start?.["conversation"], "MSJ-6: the id"),
      ),
      "MSJ-6: the second page",
    );
    const secondRows = rowsOf(secondPage["rows"], "MSJ-6: the second page's rows");
    expect(secondRows, "MSJ-6: one row on the second page").toHaveLength(1);
    expect(secondPage["more"], "MSJ-6: no third page").toBe(false);

    // Each conversation once, the greater id first (the one order: time, then id, both descending).
    const paged = [start, secondRows[0]].map((row) => text(row?.["conversation"], "MSJ-6: a row"));
    expect([...paged].sort()).toEqual([...conversations].sort());
    expect(paged).toEqual([...conversations].sort().reverse());

    // Half a page start refuses, whichever half is missing.
    const half = await page("2026-12-01T10:00:00.000Z", null);
    expect(half.error ?? "", "MSJ-6: a time with no id").toContain("badValue");
    const other = await page(null, conversations[0] ?? "");
    expect(other.error ?? "", "MSJ-6: an id with no time").toContain("badValue");
  });
});
