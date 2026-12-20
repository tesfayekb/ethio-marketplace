import { randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { laneSeeded, SEEDED_CEILING } from "./helpers/lane-seed";
import { seedScratchChain } from "./helpers/locations";
import {
  msgClean,
  msgFallbackRead,
  msgFallbackReading,
  msgJudgeHide,
  msgNonce,
  msgNoVerdicts,
  msgVerdicts,
  reapStanding,
} from "./helpers/messages-scene";
import { runWorkerOn } from "./helpers/screening-judge";
import {
  plantMarketDial,
  plantPolicyCode,
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { passwordGrant } from "./helpers/session";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 B2 AND X1 — A MESSAGE IS JUDGED BEFORE THE OTHER PERSON READS IT, ON SCRATCH ROWS
 * (MSJ-1..6).
 *
 * Every test makes its own scratch market (switched on for messages), place, seller, buyer and ads, all
 * fresh accounts, and the route is called over HTTP as a browser's client calls it (a bearer and a JSON
 * body); `reapScreening` takes the rows away after the test, the message jobs first
 * (`scratch-market-rows.ts`).
 *
 * MSJ-1 to MSJ-3 walk a message to its verdict through the real doors, the judge given by the test
 * (`runWorkerOn`, e2e/helpers/screening-judge.ts: the worker's own orchestrator, the claim aimed at the
 * message's one job, the answer scripted): a message that passes is delivered and read by the other
 * person; a message the judge hides is read by no one but its sender, who reads its code; a message the
 * judge never answered is delivered by the fallback once both people have written and the sender is
 * trusted. A message's verdict names no ad: it goes with its message, in the statement that deletes it
 * (`screening_verdicts_gone`, INC-1674), so each of the three removes its rows, the verdicts included, in
 * `afterEach` and proves none is left (`msgNoVerdicts`). MSJ-4 to MSJ-6 write the state a delivered
 * message carries on the scratch row itself, as the judge writes it (MSD-4 does the same).
 *
 * A PASS NEEDS THE LANE SEED. The route passes a message only when its risk lies under a pass mark, and a
 * message's language is never proven for a scratch market, so the first judge never decides: the second
 * judge's answer passes only under the market's own `second.pass_mark`, which the site's band allows above 0
 * on a backend that carries the lane seed alone (e2e/helpers/lane-seed.ts, as SJA-13 reads). ethio-staging
 * ships that band closed ([0, 0]), so there the judge refuses a clean message and MSJ-1 skips; MSJ-3 reads
 * the language from that run's verdict and writes the delivered state of the two earlier messages itself,
 * and runs on both.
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
  /** The messages whose verdicts a test made, and the people a verdict struck: taken away after it. */
  const judged: string[] = [];
  const struck: string[] = [];

  test.afterEach(async () => {
    await reapStanding(struck.splice(0));
    await reapScreening(reap);
    await msgNoVerdicts(judged.splice(0));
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

  /** What `person` reads of a conversation through the reader door: its messages, as the door shows them. */
  async function reads(person: TestUser, conversation: string, what: string) {
    const answer = payloadOf(
      await (
        await asPerson(person)
      ).rpc("conversation_messages", {
        p_conversation: conversation,
        p_after_seq: 0,
        p_limit: 100,
      }),
      what,
    );
    return rowsOf(answer["messages"], `${what}: the messages`);
  }

  test("MSJ-1 a message the judge passes is delivered with its verdict, and the other person reads it", async ({
    request,
  }) => {
    test.skip(
      !(await laneSeeded()),
      "MSJ-1 needs the lane seed (DEC-627): it runs on CI's temporary backends, never on ethio-staging",
    );
    const { market, seller, buyer, ads } = await scene(1);
    // The market's own second pass mark inside the seeded band: a clean answer (risk 0) lies under it.
    await plantMarketDial(market, "second.pass_mark", {
      value: 0.5,
      floor: 0,
      ceiling: SEEDED_CEILING,
    });
    const words = `A passing message ${msgNonce()}`;
    const sent = await send(request, buyer, {
      listing: ads[0],
      client_id: randomUUID(),
      text: words,
    });
    expect(sent.status, `MSJ-1: the message ${JSON.stringify(sent.body)}`).toBe(200);
    expect(sent.body, "MSJ-1: the judge at once gave no answer").toMatchObject({
      ok: true,
      seq: 1,
      state: "pending",
    });
    const stored = await messageOf(sent, "MSJ-1");
    judged.push(stored.id);
    expect(await reads(seller, stored.conversation, "MSJ-1: before the judge")).toEqual([]);

    const run = await runWorkerOn(stored.id, msgClean);
    expect(run.result.outcome, `MSJ-1: the run ${JSON.stringify(run.logs)}`).toBe("ok");
    expect(run.calls.length, "MSJ-1: the judge was asked").toBeGreaterThan(0);

    const after = await messageOf(sent, "MSJ-1 judged");
    const verdicts = await msgVerdicts(stored.id, "MSJ-1");
    expect(
      after.row,
      `MSJ-1: the stored message ${JSON.stringify(verdicts)} ${JSON.stringify(run.logs)}`,
    ).toMatchObject({ state: "delivered" });
    expect(after.row?.judged_at, "MSJ-1: the judge's time").not.toBeNull();
    expect(verdicts.at(-1)?.decision, "MSJ-1: the verdict").toBe("pass");
    expect(await reads(seller, stored.conversation, "MSJ-1: the seller reads")).toMatchObject([
      { seq: 1, mine: false, state: "delivered", body: words },
    ]);
  });

  test("MSJ-2 a message the judge hides is read by no one but its sender, who reads its code and the strike it gave", async ({
    request,
  }) => {
    const { market, seller, buyer, ads } = await scene(1);
    struck.push(buyer.id);
    const code = await plantPolicyCode(market, "rule");
    const body = {
      listing: ads[0],
      client_id: randomUUID(),
      text: `A hidden message ${msgNonce()}`,
    };
    const sent = await send(request, buyer, body);
    expect(sent.status, `MSJ-2: the message ${JSON.stringify(sent.body)}`).toBe(200);
    const stored = await messageOf(sent, "MSJ-2");
    judged.push(stored.id);

    await msgJudgeHide(stored.id, code, "MSJ-2");

    const after = await messageOf(sent, "MSJ-2 judged");
    expect(after.row, "MSJ-2: the stored message").toMatchObject({
      state: "hidden",
      hidden_code: code,
    });
    expect(await reads(seller, stored.conversation, "MSJ-2: the seller reads")).toEqual([]);
    expect(await reads(buyer, stored.conversation, "MSJ-2: the sender reads")).toMatchObject([
      { seq: 1, mine: true, state: "hidden" },
    ]);
    // The sender's retry of the same message reads its code back, and its standing holds the strike's.
    const replay = await send(request, buyer, body);
    expect(replay.body, "MSJ-2: the retry reads the stored state").toMatchObject({
      ok: true,
      state: "hidden",
      code,
      replay: true,
    });
    const standing = payloadOf(await (await asPerson(buyer)).rpc("my_standing"), "MSJ-2: standing");
    expect(rowsOf(standing["list"], "MSJ-2: the strikes")).toMatchObject([{ code, step: 1 }]);
    expect((await msgVerdicts(stored.id, "MSJ-2")).at(-1)?.decision, "MSJ-2: the verdict").not.toBe(
      "pass",
    );
  });

  test("MSJ-3 a message the judge never answered is delivered by the fallback once both people have written and the sender is trusted and its language proven", async ({
    request,
  }) => {
    const { market, seller, buyer, ads } = await scene(1);
    // The market's own trust numbers, inside the site's limits: a day old, one delivered message.
    await plantMarketDial(market, "message_trust_days", { value: 1, floor: 1, ceiling: 30 });
    await plantMarketDial(market, "message_trust_count", { value: 1, floor: 1, ceiling: 20 });
    const older = await adminClient()
      .from("profiles")
      .update({ created_at: new Date(Date.now() - 3 * 86_400_000).toISOString() })
      .eq("user_id", buyer.id);
    expect(older.error, "MSJ-3: making the sender's account older").toBeNull();

    // Both people write. The sender's first message is read by the judge, whose verdict names the language
    // (this market's pass mark lets no answer pass, so the message itself ends refused with no code, and
    // no strike); both messages are then marked delivered on their scratch rows, as the judge marks a pass.
    const first = await send(request, buyer, {
      listing: ads[0],
      client_id: randomUUID(),
      text: `Is it still available? ${msgNonce()}`,
    });
    expect(first.status, `MSJ-3: the first message ${JSON.stringify(first.body)}`).toBe(200);
    const one = await messageOf(first, "MSJ-3 first");
    judged.push(one.id);
    const judgeRun = await runWorkerOn(one.id, msgClean);
    expect(judgeRun.result.outcome, `MSJ-3: the judge's run ${JSON.stringify(judgeRun.logs)}`).toBe(
      "ok",
    );
    await deliver(one.id);
    const answered = await send(request, seller, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Yes, it is. ${msgNonce()}`,
    });
    expect(answered.status, `MSJ-3: the answer ${JSON.stringify(answered.body)}`).toBe(200);
    const two = await messageOf(answered, "MSJ-3 second");
    judged.push(two.id);
    await deliver(two.id);

    // The sender's third message: the judge gave no answer, so it waits.
    const third = await send(request, buyer, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Can I see it tomorrow? ${msgNonce()}`,
    });
    expect(third.status, `MSJ-3: the third message ${JSON.stringify(third.body)}`).toBe(200);
    expect(third.body, "MSJ-3: a message the judge never answered waits").toMatchObject({
      state: "pending",
    });
    const waiting = await messageOf(third, "MSJ-3 third");
    judged.push(waiting.id);

    // Positive control: the language of the sender's words is read but not proven for the market, so the
    // fallback leaves the message waiting.
    const db = adminClient();
    const early = await db.rpc("message_fallback", { p_message: waiting.id });
    expect(early.error, "MSJ-3: the fallback before the proof").toBeNull();
    expect(early.data, "MSJ-3: an unproven language leaves the message waiting").toBe("pending");

    // The language proven (INC-1619): the newest closed run of the test set AND the newest closed run of the
    // attack set of the language in the market both passed, under the rules version of the verdict the
    // fallback reads (INC-1685): the third message's own when the at-once judge gave it one, else the
    // sender's earlier one. The scene reads it from the rows, never types it. Each is planted on the scratch
    // market (a set and its run): with the test run alone the message still waits, with the attack run
    // beside it the fallback delivers.
    const read = await msgFallbackRead(waiting.id, [one.id, waiting.id], "MSJ-3");
    const rules = read?.rules_version;
    expect(typeof read?.language, `MSJ-3: the verdict's language ${JSON.stringify(read)}`).toBe(
      "string",
    );
    expect(typeof rules, `MSJ-3: the verdict's rules version ${JSON.stringify(read)}`).toBe(
      "string",
    );
    const planted: Array<"test" | "attack"> = ["test", "attack"];
    for (const kind of planted) {
      const set = await db
        .from("screening_test_sets")
        .insert({
          lang_code: String(read?.language),
          country_code: market.code,
          kind,
          state: "active",
          created_by: seller.id,
          sealed_at: new Date().toISOString(),
        })
        .select("id")
        .single();
      expect(set.error, `MSJ-3: planting the ${kind} set`).toBeNull();
      const run = await db.from("screening_test_runs").insert({
        set_id: String(set.data?.id),
        lang_code: String(read?.language),
        country_code: market.code,
        kind,
        rules_version: String(rules),
        state: "passed",
        finished_at: new Date().toISOString(),
        total: 0,
        counts: { pass: 0 },
      });
      expect(run.error, `MSJ-3: planting the passed ${kind} run`).toBeNull();
      if (kind === "test") {
        const half = await db.rpc("message_fallback", { p_message: waiting.id });
        expect(half.error, "MSJ-3: the fallback after the test run").toBeNull();
        expect(half.data, "MSJ-3: a test run without the attack run proves nothing").toBe(
          "pending",
        );
      }
    }

    // The rows the fallback decides on, read before and after its call: an answer other than `delivered`
    // fails with them in the message, so the log names what held it back (INC-1678).
    const items = [one.id, two.id, waiting.id];
    const rowsBefore = await msgFallbackReading(items, buyer.id, market.code);
    const late = await db.rpc("message_fallback", { p_message: waiting.id });
    const rowsAfter = await msgFallbackReading(items, buyer.id, market.code);
    const rowsRead = `before ${JSON.stringify(rowsBefore)} after ${JSON.stringify(rowsAfter)}`;
    expect(late.error, `MSJ-3: the fallback after the proof ${rowsRead}`).toBeNull();
    expect(late.data, `MSJ-3: the fallback delivers ${rowsRead}`).toBe("delivered");
    const delivered = await messageOf(third, "MSJ-3 delivered");
    expect(delivered.row, "MSJ-3: delivered by the fallback, not judged").toMatchObject({
      state: "delivered",
      judged_at: null,
    });
    expect(
      (await reads(seller, one.conversation, "MSJ-3: the seller reads")).map((row) => row["seq"]),
    ).toEqual([1, 2, 3]);
  });

  test("MSJ-4 a new account's message is judged at once and, with no answer from the judge, waits pending even when both people have already written; the other person reads nothing of it", async ({
    request,
  }) => {
    const { seller, buyer, ads } = await scene(1);
    const first = await send(request, buyer, {
      listing: ads[0],
      client_id: randomUUID(),
      text: `Is it still available? ${msgNonce()}`,
    });
    expect(first.status, `MSJ-4: the first message ${JSON.stringify(first.body)}`).toBe(200);
    expect(first.body).toMatchObject({ ok: true, seq: 1, state: "pending", replay: false });
    const one = await messageOf(first, "MSJ-4 first");
    await deliver(one.id);

    // The seller answers: the second message of the conversation, then delivered the same way.
    const second = await send(request, seller, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Yes, it is. ${msgNonce()}`,
    });
    expect(second.status, `MSJ-4: the answer ${JSON.stringify(second.body)}`).toBe(200);
    expect(second.body).toMatchObject({ ok: true, seq: 2 });
    await deliver((await messageOf(second, "MSJ-4 second")).id);

    // Both people have now a delivered message in the conversation; the buyer's account is new.
    const third = await send(request, buyer, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `Can I see it tomorrow? ${msgNonce()}`,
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
    const words = `Notice probe ${msgNonce(12)}`;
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
        text: `A first message ${msgNonce()}`,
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
