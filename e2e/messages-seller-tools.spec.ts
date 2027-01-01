import { randomUUID } from "node:crypto";

import { listingPath } from "../src/features/ad-page/address";
import { expect, test } from "./fixtures";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { doorAnswer } from "./helpers/door-answer";
import { laneSeeded, SEEDED_CEILING } from "./helpers/lane-seed";
import {
  msgClean,
  msgDecide,
  msgDeliver,
  msgFirst,
  msgNonce,
  msgNotices,
  msgNow,
  msgObject,
  msgObjects,
  msgPayload,
  msgRead,
  msgScene,
  msgSend,
  messagingReap,
  reapMessaging,
  type MsgScene,
} from "./helpers/messages-scene";
import {
  plantMarketDial,
  plantPolicyCode,
  scratchFreshSeller,
  seedAd,
} from "./helpers/screening-paths";
import { runWorkerOn } from "./helpers/screening-judge";
import { gotoReady } from "./helpers/ui";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 X1 — THE SELLER'S TOOLS AND THE AD'S PUBLIC QUESTIONS, ON SCRATCH ROWS
 * (SLT-1..3, MQS-1..3; cursor-stage3-x1b: AWH-1, AWH-2 and QTA-1).
 *
 * Every test makes its own scratch market (open for messages), place, seller, buyer and ads (`msgScene`,
 * e2e/helpers/messages-scene.ts) and calls the doors as the people do: the browser's client over REST for
 * the doors, the send route over HTTP for a message. `afterEach` takes the rows away — the people's tools,
 * notices and strikes, the market with its conversations, messages, questions and jobs — and proves no
 * verdict of a message or a question is left (`reapMessaging`, INC-1674).
 *
 * WHERE A JUDGE'S PASS IS NEEDED. A message or a question passes the judge only under a pass mark the
 * site's closed band allows on a backend that carries the lane seed (e2e/helpers/lane-seed.ts), as
 * messages-judge.spec.ts says at its head. A test that needs an item PASSED as its starting point has a
 * person decide it (`msgDecide`: the verdict row the staff's decide door writes, pass `person`): the
 * worker's next run goes straight to the apply door with no judge call, and the item moves by that door's
 * own law — a question passes, the pair publishes — on every backend. SLT-2 alone asks the judge itself,
 * and asserts the pass only where the lane seed lets one happen.
 */

test.describe("MESSAGES — the seller's tools and the public questions (stage 3, x1)", () => {
  const reap = messagingReap();

  test.afterEach(async () => {
    await reapMessaging(reap);
  });

  /** The ad's row id, from the public id the scene gives. */
  async function listingIdOf(publicId: string | undefined) {
    const read = await adminClient()
      .from("listings")
      .select("id")
      .eq("public_id", String(publicId))
      .single();
    expect(read.error, "reading the ad's id").toBeNull();
    return String(read.data?.id);
  }

  /** The automatic messages of a conversation, oldest first. */
  async function autoRepliesOf(conversation: string, what: string) {
    const read = await adminClient()
      .from("messages")
      .select("id, sender_id, body, state, author_kind, seq")
      .eq("conversation_id", conversation)
      .eq("author_kind", "auto")
      .order("seq", { ascending: true });
    expect(read.error, `${what}: reading the automatic messages`).toBeNull();
    const rows = read.data ?? [];
    for (const row of rows) reap.messages.push(String(row.id));
    return rows;
  }

  /** What `person` reads of the other person's last-seen number in a conversation (null: none shown). */
  async function seenSeqOf(person: TestUser, conversation: string, what: string) {
    const answer = msgPayload(
      await (
        await asPerson(person)
      ).rpc("conversation_messages", {
        p_conversation: conversation,
        p_after_seq: 0,
        p_limit: 100,
      }),
      what,
    );
    expect(Object.keys(answer), `${what}: the reader names the Seen mark`).toContain("seen_seq");
    return answer["seen_seq"];
  }

  /** A shell door's refusal reads in the transport: the call's error begins with the code. */
  async function refusalOf(
    person: TestUser,
    door: string,
    args: Record<string, unknown>,
    code: string,
    what: string,
  ) {
    const refused = await (await asPerson(person)).rpc(door, args);
    expect(refused.data, `${what}: a refusal carries no answer`).toBeNull();
    expect(refused.error, `${what}: refused ${code}`).toContain(code);
  }

  test("SLT-1 Away mode answers a conversation's first message once and not the second, and a conversation of its own has its own reply", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 2);
    const seller = await asPerson(scene.seller);
    const words = `Away until the weekend ${msgNonce()}`;
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    expect(
      doorAnswer(await seller.rpc("seller_away_set", { p_until: until, p_text: words }), "SLT-1"),
      "SLT-1: Away on",
    ).toMatchObject({ ok: true, away: true });
    const tools = msgPayload(await seller.rpc("my_seller_tools"), "SLT-1: the seller's tools");
    expect(
      msgObject(tools["away"], "SLT-1: Away"),
      "SLT-1: Away reads on with its text",
    ).toMatchObject({ on: true, text: words });

    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    const afterFirst = await autoRepliesOf(first.conversation, "SLT-1 first");
    expect(
      afterFirst,
      "SLT-1: the first message is answered with the Away text, waiting for the judge",
    ).toMatchObject([{ sender_id: scene.seller.id, body: words, state: "pending" }]);

    const second = await msgSend(reap, request, scene.buyer, {
      conversation: first.conversation,
      client_id: randomUUID(),
      text: `And the price? ${msgNonce()}`,
    });
    expect(second.status, `SLT-1: the second message ${JSON.stringify(second.body)}`).toBe(200);
    const afterSecond = await autoRepliesOf(first.conversation, "SLT-1 second");
    expect(
      afterSecond.map((row) => row.id),
      "SLT-1: the second message is not answered again",
    ).toEqual(afterFirst.map((row) => row.id));
    const all = await adminClient()
      .from("messages")
      .select("seq")
      .eq("conversation_id", first.conversation);
    expect(all.error, "SLT-1: counting the conversation").toBeNull();
    expect(all.data, "SLT-1: the buyer's two messages and the one reply").toHaveLength(3);

    // Once per conversation: the buyer's first message about the seller's other ad has its own reply.
    const other = await msgSend(reap, request, scene.buyer, {
      listing: scene.ads[1],
      client_id: randomUUID(),
      text: `Is this one still there? ${msgNonce()}`,
    });
    expect(other.status, `SLT-1: the other ad ${JSON.stringify(other.body)}`).toBe(200);
    const otherConversation = String(other.body["conversation"]);
    expect(otherConversation, "SLT-1: a conversation of its own").not.toBe(first.conversation);
    expect(
      await autoRepliesOf(otherConversation, "SLT-1 other"),
      "SLT-1: its own reply",
    ).toHaveLength(1);

    // Off: the text stays, no further reply.
    expect(
      doorAnswer(await seller.rpc("seller_away_set", { p_until: null, p_text: null }), "SLT-1"),
      "SLT-1: Away off",
    ).toMatchObject({ ok: true, away: false });
    const off = msgPayload(await seller.rpc("my_seller_tools"), "SLT-1: the tools after");
    expect(msgObject(off["away"], "SLT-1: Away").on, "SLT-1: Away reads off").toBe(false);
    await refusalOf(
      scene.seller,
      "seller_away_set",
      { p_until: null, p_text: null },
      "nothingChanged",
      "SLT-1: Away off again",
    );
  });

  /** The seller's unread count of a conversation, as their own list reads it. */
  async function sellerUnread(scene: MsgScene, conversation: string, what: string) {
    const list = msgPayload(
      await (
        await asPerson(scene.seller)
      ).rpc("my_conversations", {
        p_role: "seller",
        p_archived: false,
        p_before: null,
        p_before_id: null,
        p_limit: 10,
      }),
      what,
    );
    const row = msgObjects(list["rows"], `${what}: the rows`).find(
      (item) => item["conversation"] === conversation,
    );
    return row?.["unread"];
  }

  test("AUM-1 after a starter's answer the seller's unread count is 1", async ({ request }) => {
    const scene = await msgScene(reap, 1);
    const sent = await msgSend(reap, request, scene.buyer, {
      listing: scene.ads[0],
      client_id: randomUUID(),
      text: `Is it still available? ${msgNonce()}`,
      starter: "still_available",
    });
    expect(sent.status, `AUM-1: the send ${JSON.stringify(sent.body)}`).toBe(200);
    const first = await msgRead(sent.body, "AUM-1");
    expect(
      await autoRepliesOf(first.conversation, "AUM-1"),
      "AUM-1: the starter is answered",
    ).toMatchObject([{ sender_id: scene.seller.id, state: "delivered" }]);
    await msgDeliver(first.id);
    expect(
      await sellerUnread(scene, first.conversation, "AUM-1"),
      "AUM-1: the buyer's message is still unread",
    ).toBe(1);
  });

  test("AUM-2 after an Away reply the seller's unread count is 1", async ({ request }) => {
    const scene = await msgScene(reap, 1);
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    doorAnswer(
      await (
        await asPerson(scene.seller)
      ).rpc("seller_away_set", { p_until: until, p_text: `Away ${msgNonce()}` }),
      "AUM-2: Away on",
    );
    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    const replies = await autoRepliesOf(first.conversation, "AUM-2");
    expect(replies, "AUM-2: the Away reply").toHaveLength(1);
    await msgDeliver(first.id);
    await msgDeliver(String(replies[0]?.id));
    expect(
      await sellerUnread(scene, first.conversation, "AUM-2"),
      "AUM-2: the buyer's message is still unread",
    ).toBe(1);
  });

  test("AWN-1 listing_messaging answers the away end", async () => {
    const scene = await msgScene(reap, 1);
    const seller = await asPerson(scene.seller);
    const anonymous = await asAnonymous();
    const endOf = async (what: string) => {
      const answer = msgPayload(
        await anonymous.rpc("listing_messaging", { p_listing: scene.ads[0] }),
        what,
      );
      const end = answer["away_until"];
      return typeof end === "string" ? new Date(end).toISOString() : end;
    };
    expect(await endOf("AWN-1: before"), "AWN-1: no end while not away").toBeNull();
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    doorAnswer(
      await seller.rpc("seller_away_set", { p_until: until, p_text: `Away ${msgNonce()}` }),
      "AWN-1: Away on",
    );
    expect(await endOf("AWN-1: away"), "AWN-1: the end").toBe(until);
    doorAnswer(
      await seller.rpc("seller_away_set", { p_until: null, p_text: null }),
      "AWN-1: Away off",
    );
    expect(await endOf("AWN-1: after"), "AWN-1: none again").toBeNull();
  });

  test("SLT-2 a saved reply is kept, changed and deleted by its owner, and sent it is an ordinary message that waits for the judge", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const seeded = await laneSeeded();
    test.info().annotations.push({
      type: "branch",
      description: seeded
        ? "SLT-2: the lane seed's band, a clean answer under the market's own mark passes"
        : "SLT-2: the migrations' band, the judge reads and refuses a clean answer; the pass is proven on a seeded lane",
    });
    if (seeded)
      await plantMarketDial(scene.market, "second.pass_mark", {
        value: 0.5,
        floor: 0,
        ceiling: SEEDED_CEILING,
      });
    const seller = await asPerson(scene.seller);
    const words = `Thank you for asking ${msgNonce()}`;
    const saved = doorAnswer(
      await seller.rpc("saved_reply_set", { p_reply: null, p_text: words }),
      "SLT-2: saving",
    );
    const reply = String(saved["reply"]);
    const readReplies = async (what: string) =>
      msgObjects(
        msgPayload(await seller.rpc("my_seller_tools"), what)["replies"],
        `${what}: the replies`,
      );
    expect(await readReplies("SLT-2 saved"), "SLT-2: the saved text is read back").toEqual([
      { reply, text: words },
    ]);
    const changed = `${words} (changed)`;
    doorAnswer(
      await seller.rpc("saved_reply_set", { p_reply: reply, p_text: changed }),
      "SLT-2: changing",
    );
    expect(await readReplies("SLT-2 changed"), "SLT-2: the change is read back").toEqual([
      { reply, text: changed },
    ]);
    await refusalOf(
      scene.buyer,
      "saved_reply_set",
      { p_reply: reply, p_text: "not mine" },
      "badValue",
      "SLT-2: another person's saved text",
    );

    // The composer sends the saved text as an ordinary message: it waits for the judge, who reads it.
    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    await msgDeliver(first.id);
    const sent = await msgSend(reap, request, scene.seller, {
      conversation: first.conversation,
      client_id: randomUUID(),
      text: changed,
    });
    expect(sent.status, `SLT-2: sending the saved text ${JSON.stringify(sent.body)}`).toBe(200);
    expect(sent.body, "SLT-2: it waits for the judge as any message").toMatchObject({
      ok: true,
      state: "pending",
    });
    const stored = await msgRead(sent.body, "SLT-2");
    expect(stored.row, "SLT-2: stored as written, not yet judged").toMatchObject({
      state: "pending",
      judged_at: null,
    });
    const run = await runWorkerOn(stored.id, msgClean);
    expect(run.result.outcome, `SLT-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
    expect(run.calls.length, "SLT-2: the judge was asked").toBeGreaterThan(0);
    const judged = await msgNow(stored.id, "SLT-2 judged");
    expect(judged?.judged_at, "SLT-2: the judge's time").not.toBeNull();
    if (seeded) expect(judged?.state, "SLT-2: the judge passes it").toBe("delivered");

    doorAnswer(await seller.rpc("saved_reply_delete", { p_reply: reply }), "SLT-2: deleting");
    expect(await readReplies("SLT-2 deleted"), "SLT-2: none is left").toEqual([]);
    await refusalOf(
      scene.seller,
      "saved_reply_delete",
      { p_reply: reply },
      "nothingChanged",
      "SLT-2: deleting it again",
    );
  });

  test("SLT-3 Seen shows the other person's mark only to a reader who has written, rises only and stops at the last message", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    const conversation = first.conversation;
    const buyer = await asPerson(scene.buyer);
    const seller = await asPerson(scene.seller);

    // The seller has read the buyer's message but written nothing: the buyer sees the mark, the seller none.
    expect(
      doorAnswer(
        await seller.rpc("conversation_seen", { p_conversation: conversation, p_seq: 1 }),
        "SLT-3",
      ),
      "SLT-3: the seller marks the message seen",
    ).toMatchObject({ ok: true, last_seen_seq: 1 });
    expect(
      await seenSeqOf(scene.buyer, conversation, "SLT-3: the buyer reads"),
      "SLT-3: a reader who has written sees the other's mark",
    ).toBe(1);
    expect(
      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads before writing"),
      "SLT-3: a reader who has not written sees none, though the buyer has seen their own message",
    ).toBeNull();

    // The seller writes: the buyer's mark (their own message) shows to them.
    const answer = await msgSend(reap, request, scene.seller, {
      conversation,
      client_id: randomUUID(),
      text: `Yes, it is. ${msgNonce()}`,
    });
    expect(answer.status, `SLT-3: the seller's answer ${JSON.stringify(answer.body)}`).toBe(200);
    expect(
      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads after writing"),
      "SLT-3: after writing the seller sees the buyer's mark",
    ).toBe(1);

    // The mark rises, never falls and never passes the last message.
    expect(
      doorAnswer(
        await buyer.rpc("conversation_seen", { p_conversation: conversation, p_seq: 99 }),
        "SLT-3",
      ),
      "SLT-3: a mark past the last message stops at it",
    ).toMatchObject({ ok: true, last_seen_seq: 2 });
    expect(
      doorAnswer(
        await buyer.rpc("conversation_seen", { p_conversation: conversation, p_seq: 1 }),
        "SLT-3",
      ),
      "SLT-3: a lower mark leaves it",
    ).toMatchObject({ ok: true, last_seen_seq: 2 });
    expect(
      await seenSeqOf(scene.seller, conversation, "SLT-3: the seller reads the risen mark"),
      "SLT-3: the seller sees the buyer's mark at 2",
    ).toBe(2);
  });

  /** A buyer's question under the scene's first ad, asked by the ad's public id as the ad page asks it, read back whole. */
  async function askQuestion(scene: MsgScene, words: string) {
    const answer = doorAnswer(
      await (
        await asPerson(scene.buyer)
      ).rpc("listing_question_ask", {
        p_listing: String(scene.ads[0]),
        p_text: words,
      }),
      "the question",
    );
    expect(answer, "the question waits for the judge").toMatchObject({
      ok: true,
      state: "pending",
    });
    const question = String(answer["question"]);
    reap.questions.push(question);
    return question;
  }

  /** The question's row as the tables hold it. */
  async function questionOf(question: string, what: string) {
    const read = await adminClient()
      .from("listing_questions")
      .select("state, answer_state, answer_public, answered_at, answer, published_at")
      .eq("id", question)
      .single();
    expect(read.error, `${what}: reading the question`).toBeNull();
    return read.data;
  }

  /** The public read of the ad's published questions, by its public id, as an anonymous visitor makes it. */
  async function publicRead(
    listing: string,
    limit: number,
    start: { before: string; id: string } | null,
  ) {
    const answer = msgPayload(
      await (
        await asAnonymous()
      ).rpc("listing_questions", {
        p_listing: listing,
        p_before: start?.before ?? null,
        p_before_id: start?.id ?? null,
        p_limit: limit,
      }),
      "the public read",
    );
    return { rows: msgObjects(answer["rows"], "the public rows"), more: answer["more"] };
  }

  /** A person's pass on the question's present content, applied by the worker's next run. */
  async function passQuestion(question: string, what: string) {
    await msgDecide("question", question, "pass");
    const run = await runWorkerOn(question, msgClean);
    expect(run.result.outcome, `${what}: the run ${JSON.stringify(run.logs)}`).toBe("ok");
  }

  test("MQS-1 a question is unseen until it passes and the seller's public answer passes too, then the pair is read by anyone", async () => {
    const scene = await msgScene(reap, 1);
    const publicId = String(scene.ads[0]);
    const words = `Does it come with the charger? ${msgNonce()}`;
    const question = await askQuestion(scene, words);
    expect(await publicRead(publicId, 10, null), "MQS-1: a pending question is unseen").toEqual({
      rows: [],
      more: false,
    });
    await refusalOf(
      scene.seller,
      "listing_question_answer",
      { p_question: question, p_text: "Yes.", p_public: true },
      "nothingChanged",
      "MQS-1: answering before it passes",
    );

    await passQuestion(question, "MQS-1 question");
    expect(await questionOf(question, "MQS-1"), "MQS-1: the question passed").toMatchObject({
      state: "passed",
      answer_state: null,
      published_at: null,
    });
    expect(
      (await publicRead(publicId, 10, null)).rows,
      "MQS-1: a passed question is still unseen",
    ).toEqual([]);
    expect(
      await msgNotices(scene.seller.id, "questions.to_answer", "MQS-1"),
      "MQS-1: the seller is told there is a question to answer",
    ).toHaveLength(1);

    const reply = `Yes, the charger is included ${msgNonce()}`;
    expect(
      doorAnswer(
        await (
          await asPerson(scene.seller)
        ).rpc("listing_question_answer", { p_question: question, p_text: reply, p_public: true }),
        "MQS-1: the public answer",
      ),
      "MQS-1: the answer waits for the judge",
    ).toMatchObject({ ok: true, state: "pending" });
    expect(
      (await publicRead(publicId, 10, null)).rows,
      "MQS-1: an answer in review is unseen",
    ).toEqual([]);

    await passQuestion(question, "MQS-1 answer");
    const published = await questionOf(question, "MQS-1 published");
    expect(published, "MQS-1: both parts passed, the pair published").toMatchObject({
      state: "passed",
      answer_state: "passed",
      answer_public: true,
    });
    expect(published?.published_at, "MQS-1: the pair's time").not.toBeNull();
    const read = await publicRead(publicId, 10, null);
    expect(read.rows, "MQS-1: anyone reads the pair").toMatchObject([
      { question, text: words, answer: reply },
    ]);
    expect(JSON.stringify(read), "MQS-1: the read names no asker").not.toContain(scene.buyer.id);
    expect(
      await msgNotices(scene.buyer.id, "questions.published", "MQS-1"),
      "MQS-1: the asker is told the answer is published",
    ).toHaveLength(1);
  });

  test("SET1-6 the Seen mark goes both ways or not at all: either person's switch off hides it from both, and it is still recorded", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    await msgDeliver(first.id);
    const { conversation } = first;

    async function answered() {
      const sent = await msgSend(reap, request, scene.seller, {
        conversation,
        client_id: randomUUID(),
        text: `Yes, it is ${msgNonce()}`,
      });
      expect(sent.status, `SET1-6: the answer ${JSON.stringify(sent.body)}`).toBe(200);
      await msgDeliver((await msgRead(sent.body, "SET1-6: the answer")).id);
    }
    async function readTo(person: TestUser, seq: number) {
      doorAnswer(
        await (
          await asPerson(person)
        ).rpc("conversation_seen", { p_conversation: conversation, p_seq: seq }),
        "SET1-6: marking seen",
      );
    }
    async function switchOf(person: TestUser, on: boolean) {
      const caller = await asPerson(person);
      const set = msgPayload(
        await caller.rpc("my_messaging_pref_set", { p_key: "seen_marks", p_on: on }),
        "SET1-6: setting the switch",
      );
      expect(set, "SET1-6: the setter says what stands").toEqual({ seen_marks: on });
      expect(
        msgPayload(await caller.rpc("my_messaging_prefs"), "SET1-6: reading the switch"),
        "SET1-6: the caller reads their own",
      ).toEqual({ seen_marks: on });
    }
    const marks = async (what: string) => [
      await seenSeqOf(scene.buyer, conversation, `${what}, the buyer reads`),
      await seenSeqOf(scene.seller, conversation, `${what}, the seller reads`),
    ];

    await answered();
    await readTo(scene.buyer, 2);
    expect(
      msgPayload(await (await asPerson(scene.buyer)).rpc("my_messaging_prefs"), "SET1-6: no row"),
      "SET1-6: on until switched off",
    ).toEqual({ seen_marks: true });
    expect(await marks("SET1-6: both on"), "SET1-6: both on").toEqual([2, 2]);

    await switchOf(scene.buyer, false);
    expect(await marks("SET1-6: buyer off"), "SET1-6: the buyer's off").toEqual([null, null]);
    await switchOf(scene.buyer, true);
    await switchOf(scene.seller, false);
    expect(await marks("SET1-6: seller off"), "SET1-6: the seller's off").toEqual([null, null]);
    await switchOf(scene.buyer, false);
    expect(await marks("SET1-6: both off"), "SET1-6: both off").toEqual([null, null]);

    await answered();
    await readTo(scene.buyer, 3);
    await switchOf(scene.buyer, true);
    await switchOf(scene.seller, true);
    expect(await marks("SET1-6: on again"), "SET1-6: recorded while off").toEqual([3, 3]);

    await refusalOf(
      scene.buyer,
      "my_messaging_pref_set",
      { p_key: "away", p_on: false },
      "badValue:key",
      "SET1-6: another key",
    );
  });

  test("SEC3-B3 a published pair judged again and refused leaves the visitor's read, and the answer's writer gets a hide's notice", async () => {
    const scene = await msgScene(reap, 1);
    const publicId = String(scene.ads[0]);
    const code = await plantPolicyCode(scene.market, "rule");
    const question = await askQuestion(scene, `Is the box included? ${msgNonce()}`);
    await passQuestion(question, "SEC3-B3 question");
    doorAnswer(
      await (
        await asPerson(scene.seller)
      ).rpc("listing_question_answer", {
        p_question: question,
        p_text: `Yes, it is ${msgNonce()}`,
        p_public: true,
      }),
      "SEC3-B3: the public answer",
    );
    await passQuestion(question, "SEC3-B3 answer");
    expect(
      (await publicRead(publicId, 10, null)).rows,
      "SEC3-B3: anyone reads the pair",
    ).toHaveLength(1);
    expect(
      await msgNotices(scene.seller.id, "standing.strike", "SEC3-B3 before"),
      "SEC3-B3: no strike before",
    ).toEqual([]);

    const again = await adminClient().rpc("screening_enqueue", {
      p_kind: "question",
      p_item: question,
    });
    expect(again.error, "SEC3-B3: queued to be judged again").toBeNull();
    await msgDecide("question", question, "refuse", code);
    const run = await runWorkerOn(question, msgClean);
    expect(run.result.outcome, `SEC3-B3: the run ${JSON.stringify(run.logs)}`).toBe("ok");

    expect(
      await publicRead(publicId, 10, null),
      "SEC3-B3: the pair left the visitor's read",
    ).toEqual({ rows: [], more: false });
    expect(await questionOf(question, "SEC3-B3"), "SEC3-B3: the answer is hidden").toMatchObject({
      state: "passed",
      answer_state: "hidden",
    });
    expect(
      await msgNotices(scene.seller.id, "standing.strike", "SEC3-B3 after"),
      "SEC3-B3: the answer's writer gets a hide's notice",
    ).toHaveLength(1);
  });

  test("MQS-2 a question answered privately is a message to the asker and is never public", async () => {
    const scene = await msgScene(reap, 1);
    const publicId = String(scene.ads[0]);
    const question = await askQuestion(scene, `Can you deliver? ${msgNonce()}`);
    await passQuestion(question, "MQS-2 question");

    const words = `Yes, within the city ${msgNonce()}`;
    const answered = doorAnswer(
      await (
        await asPerson(scene.seller)
      ).rpc("listing_question_answer", { p_question: question, p_text: words, p_public: false }),
      "MQS-2: the private answer",
    );
    expect(answered, "MQS-2: the answer is a message that waits for the judge").toMatchObject({
      ok: true,
      question,
      state: "pending",
    });
    const message = String(answered["message"]);
    reap.messages.push(message);
    expect(
      await questionOf(question, "MQS-2"),
      "MQS-2: the row keeps only that it was given",
    ).toMatchObject({ answer: null, answer_public: false, published_at: null });
    expect((await publicRead(publicId, 10, null)).rows, "MQS-2: not public").toEqual([]);
    await refusalOf(
      scene.seller,
      "listing_question_answer",
      { p_question: question, p_text: "Again.", p_public: true },
      "nothingChanged",
      "MQS-2: a public answer after a private one",
    );

    // Judged as any message: once it passes, the asker reads it in the conversation, and it is still not public.
    await msgDecide("message", message, "pass");
    const run = await runWorkerOn(message, msgClean);
    expect(run.result.outcome, `MQS-2: the run ${JSON.stringify(run.logs)}`).toBe("ok");
    expect(await msgNow(message, "MQS-2"), "MQS-2: the message was delivered").toMatchObject({
      state: "delivered",
    });
    const read = msgPayload(
      await (
        await asPerson(scene.buyer)
      ).rpc("conversation_messages", {
        p_conversation: String(answered["conversation"]),
        p_after_seq: 0,
        p_limit: 100,
      }),
      "MQS-2: the asker reads",
    );
    expect(
      msgObjects(read["messages"], "MQS-2: the messages"),
      "MQS-2: the asker reads it",
    ).toMatchObject([{ mine: false, state: "delivered", body: words }]);
    expect((await publicRead(publicId, 10, null)).rows, "MQS-2: still not public").toEqual([]);
  });

  test("LQN-1 the asker's public name stands beside a published question on the ad's page", async ({
    page,
  }) => {
    const scene = await msgScene(reap, 1);
    const ad = await shownAd(scene);
    const published = new Date().toISOString();
    const row = await adminClient()
      .from("listing_questions")
      .insert({
        listing_id: await listingIdOf(scene.ads[0]),
        asker_id: scene.buyer.id,
        body: `Is the box included? ${msgNonce()}`,
        state: "passed",
        judged_at: published,
        answer: "Yes, it is.",
        answer_state: "passed",
        answer_public: true,
        answered_at: published,
        answer_judged_at: published,
        published_at: published,
        country_code: scene.market.code,
      })
      .select("id")
      .single();
    expect(row.error, "LQN-1: planting the pair").toBeNull();
    reap.questions.push(String(row.data?.id));
    const asker = await adminClient()
      .from("profiles")
      .select("seller_alias")
      .eq("user_id", scene.buyer.id)
      .single();
    expect(asker.error, "LQN-1: reading the asker's public name").toBeNull();

    await gotoReady(page, listingPath(ad.title, ad.publicId));
    await page.getByTestId("listing-questions-anchor").scrollIntoViewIfNeeded();
    await expect(page.getByTestId("listing-question-asker"), "LQN-1: beside it").toHaveText(
      String(asker.data?.seller_alias),
    );
  });

  test("MQS-3 the public read pages two questions with one time without a gap or a repeat", async () => {
    const scene = await msgScene(reap, 1);
    const listing = await listingIdOf(scene.ads[0]);
    const publicId = String(scene.ads[0]);
    const db = adminClient();
    const planted: string[] = [];
    const times = [
      "2026-12-01T10:00:00.000Z",
      "2026-12-01T10:00:00.000Z",
      "2026-11-30T10:00:00.000Z",
    ];
    for (const [index, published] of times.entries()) {
      const row = await db
        .from("listing_questions")
        .insert({
          listing_id: listing,
          asker_id: scene.buyer.id,
          body: `A question ${index} ${msgNonce()}`,
          state: "passed",
          judged_at: published,
          answer: `An answer ${index}`,
          answer_state: "passed",
          answer_public: true,
          answered_at: published,
          answer_judged_at: published,
          published_at: published,
          country_code: scene.market.code,
        })
        .select("id")
        .single();
      expect(row.error, `MQS-3: planting the pair ${index}`).toBeNull();
      planted.push(String(row.data?.id));
    }
    reap.questions.push(...planted);

    // One at a time: the newest time first, a tie broken by the greater id, each pair once.
    const seen: string[] = [];
    let start: { before: string; id: string } | null = null;
    for (let page = 0; page < 3; page += 1) {
      const read = await publicRead(publicId, 1, start);
      expect(read.rows, `MQS-3: page ${page + 1} holds one pair`).toHaveLength(1);
      const row = read.rows[0];
      seen.push(String(row?.["question"]));
      expect(read.more, `MQS-3: page ${page + 1} says whether another stands`).toBe(page < 2);
      start = { before: String(row?.["published_at"]), id: String(row?.["question"]) };
    }
    const tied = [planted[0], planted[1]].sort().reverse();
    expect(
      seen,
      "MQS-3: the tie by the greater id first, then the older time, no repeat or gap",
    ).toEqual([...tied, planted[2]]);

    // Half a page start refuses, whichever half is missing.
    const anonymous = await asAnonymous();
    const half = await anonymous.rpc("listing_questions", {
      p_listing: publicId,
      p_before: "2026-12-01T10:00:00.000Z",
      p_before_id: null,
      p_limit: 1,
    });
    expect(half.error ?? "", "MQS-3: a time with no id").toContain("badValue");
    const other = await anonymous.rpc("listing_questions", {
      p_listing: publicId,
      p_before: null,
      p_before_id: planted[0],
      p_limit: 1,
    });
    expect(other.error ?? "", "MQS-3: an id with no time").toContain("badValue");
  });

  /** The scene's ad with what its readers are asked by: title, place and the seller's public name. */
  async function shownAd(scene: MsgScene) {
    const publicId = String(scene.ads[0]);
    const ad = await adminClient()
      .from("listings")
      .select("title, location_id")
      .eq("public_id", publicId)
      .single();
    expect(ad.error, "reading the ad's title and place").toBeNull();
    const profile = await adminClient()
      .from("profiles")
      .select("seller_alias")
      .eq("user_id", scene.seller.id)
      .single();
    expect(profile.error, "reading the seller's public name").toBeNull();
    return {
      publicId,
      title: String(ad.data?.title),
      place: String(ad.data?.location_id),
      sellerKey: String(profile.data?.seller_alias).toLowerCase(),
    };
  }

  type ShownAd = Awaited<ReturnType<typeof shownAd>>;

  /** Whether a visitor reads the ad in its place's feed and on its seller's page. */
  async function readersOf(ad: ShownAd) {
    const anonymous = await asAnonymous();
    const holds = (call: { data: unknown; error: string | null }, what: string) =>
      msgObjects(msgPayload(call, what)["cards"], what).some(
        (card) => card["publicId"] === ad.publicId,
      );
    return {
      feed: holds(
        await anonymous.rpc("feed_page", {
          p_category_id: null,
          p_location_id: ad.place,
          p_after: null,
          p_size: 20,
        }),
        "the feed",
      ),
      sellerPage: holds(
        await anonymous.rpc("seller_feed_page", {
          p_seller_key: ad.sellerKey,
          p_after: null,
          p_size: 20,
        }),
        "the seller's page",
      ),
    };
  }

  /** Runs the index's queue, as its minute job does, until both readers answer `shown`. */
  async function drainedTo(ad: ShownAd, shown: boolean, what: string) {
    await expect
      .poll(
        async () => {
          const swept = await adminClient().rpc("feed_reindex_sweep", { p_limit: 500 });
          expect(swept.error, `${what}: draining the queue`).toBeNull();
          return readersOf(ad);
        },
        { message: what },
      )
      .toEqual({ feed: shown, sellerPage: shown });
  }

  /** The seller switches Away on for three days; the ads are hidden unless said otherwise. */
  async function goAway(scene: MsgScene, what: string) {
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const answer = doorAnswer(
      await (
        await asPerson(scene.seller)
      ).rpc("seller_away_set", { p_until: until, p_text: `Away ${msgNonce()}` }),
      what,
    );
    expect(answer, `${what}: the ads are hidden`).toMatchObject({ away: true, hide: true });
  }

  test("AWH-1 an away seller's ad leaves the feed and the seller's page, and its own link still opens", async ({
    page,
  }) => {
    const scene = await msgScene(reap, 1);
    const ad = await shownAd(scene);
    // Positive control: before Away, both readers hold the ad.
    await drainedTo(ad, true, "AWH-1: before Away");

    await goAway(scene, "AWH-1: Away on");
    await drainedTo(ad, false, "AWH-1: while away");

    await gotoReady(page, listingPath(ad.title, ad.publicId));
    await expect(page.getByTestId("listing-detail-title")).toHaveText(ad.title);
  });

  test("AWH-2 the ad is back in the feed and on the seller's page when Away is switched off", async () => {
    const scene = await msgScene(reap, 1);
    const ad = await shownAd(scene);
    await goAway(scene, "AWH-2: Away on");
    await drainedTo(ad, false, "AWH-2: while away");

    expect(
      doorAnswer(
        await (
          await asPerson(scene.seller)
        ).rpc("seller_away_set", { p_until: null, p_text: null }),
        "AWH-2: Away off",
      ),
    ).toMatchObject({ away: false });
    await drainedTo(ad, true, "AWH-2: after Away");
  });

  test("QTA-1 the seller reads a waiting question and another seller does not", async () => {
    const scene = await msgScene(reap, 1);
    const publicId = String(scene.ads[0]);
    const other = await scratchFreshSeller(reap.screening);
    await seedAd(reap.screening, other, "active");
    const waitingOf = async (person: TestUser, what: string) =>
      msgPayload(
        await (
          await asPerson(person)
        ).rpc("my_listing_questions", { p_before: null, p_before_id: null, p_limit: 50 }),
        what,
      );
    const none = { rows: [], more: false };

    const words = `Is the box included? ${msgNonce()}`;
    const question = await askQuestion(scene, words);
    expect(
      await waitingOf(scene.seller, "QTA-1: before the judge"),
      "QTA-1: a question the judge has not passed is not waiting",
    ).toEqual(none);

    await passQuestion(question, "QTA-1");
    expect(
      await waitingOf(scene.seller, "QTA-1: the seller reads"),
      "QTA-1: the passed question waits for the seller's answer",
    ).toMatchObject({
      rows: [{ question, listing: scene.ads[0], text: words }],
      more: false,
    });
    expect(
      await waitingOf(other, "QTA-1: another seller reads"),
      "QTA-1: another seller reads none of it",
    ).toEqual(none);
  });
});
