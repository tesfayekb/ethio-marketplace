import { randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { doorAnswer } from "./helpers/door-answer";
import {
  msgDeliver,
  msgFirst,
  msgJudgeHide,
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
import { reapRoles } from "./helpers/screening-moves";
import { APPEAL_SENTENCE, plantPolicyCode, scratchStaffer } from "./helpers/screening-paths";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 X1 — THE STRIKE LADDER, THE BLOCK, THE END AND THE REPORT, ON SCRATCH ROWS
 * (STL-1..4, BER-1..4; cursor-stage3-x1b: RPM-1 and RPM-2).
 *
 * Every test makes its own scratch market (open for messages), place, seller, buyer and ad (`msgScene`,
 * e2e/helpers/messages-scene.ts), calls the send route over HTTP as a browser's client does, and walks a
 * message to its verdict through the real doors: the judge is the test's (`runWorkerOn`: the worker's own
 * orchestrator, the claim aimed at the message's one job, the answer scripted), so a hidden message, its
 * strike, its limit and its appeal are the pipeline's own. A message a test needs delivered as its starting
 * point is marked so on the scratch row, as the judge marks a pass (`msgDeliver`; a pass needs the lane
 * seed, see messages-judge.spec.ts). `afterEach` takes the rows away — the strikes, limits, cases and
 * notices of the people, the market with its conversations, messages and jobs — and proves no verdict of
 * a message is left (`reapMessaging`, INC-1674).
 *
 * The refusals of a messaging door (`blocked`, `conversationEnded`, `messagingLimited`, `contactHeld`) reach
 * a browser two ways: the send route answers 422 with the code, and a shell door (DEC-333) refuses in the
 * transport, its error beginning with the code.
 */

const SEVEN_DAYS = 7 * 86_400_000;

test.describe("MESSAGES — the ladder, the block, the end and the report (stage 3, x1)", () => {
  const reap = messagingReap();
  const roles: string[] = [];
  const reviewed: string[] = [];

  test.afterEach(async () => {
    if (reviewed.length > 0) {
      const gone = await adminClient()
        .from("ai_decision_reviews")
        .delete()
        .in("item_id", reviewed.splice(0));
      expect(gone.error, "taking away the reviews").toBeNull();
    }
    await reapMessaging(reap);
    await reapRoles(roles);
  });

  /** A message `who` sends to `target`, then read by the judge, which hides it under `code`. */
  async function hiddenMessage(
    request: APIRequestContext,
    who: TestUser,
    target: { listing: string } | { conversation: string },
    code: string,
    what: string,
  ) {
    const sent = await msgSend(reap, request, who, {
      ...target,
      client_id: randomUUID(),
      text: `${what} ${msgNonce()}`,
    });
    expect(sent.status, `${what}: the message ${JSON.stringify(sent.body)}`).toBe(200);
    const stored = await msgRead(sent.body, what);
    await msgJudgeHide(stored.id, code, what);
    return stored;
  }

  /** The person's own standing, as the door answers it to them. */
  async function standingOf(person: TestUser, what: string) {
    return msgPayload(await (await asPerson(person)).rpc("my_standing"), `${what}: standing`);
  }

  /** The buyer's first message, delivered, and the seller's answer, delivered: both people have written. */
  async function bothWritten(request: APIRequestContext, scene: MsgScene) {
    const first = await msgFirst(reap, request, scene, `Is it still available? ${msgNonce()}`);
    await msgDeliver(first.id);
    const answer = await msgSend(reap, request, scene.seller, {
      conversation: first.conversation,
      client_id: randomUUID(),
      text: `Yes, it is. ${msgNonce()}`,
    });
    expect(answer.status, `the seller's answer ${JSON.stringify(answer.body)}`).toBe(200);
    const second = await msgRead(answer.body, "the seller's answer");
    await msgDeliver(second.id);
    return { conversation: first.conversation, first, second };
  }

  /** What `person` reads of a conversation: its messages and the open and blocked marks. */
  async function conversationReadBy(person: TestUser, conversation: string, what: string) {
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
    return {
      messages: msgObjects(answer["messages"], `${what}: the messages`),
      open: answer["open"],
      blockedByMe: answer["blocked_by_me"],
    };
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

  test("STL-1 a message the judge hides gives its sender strike 1: warned, not limited, the reason read back, one appeal allowed", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const hidden = await hiddenMessage(
      request,
      scene.buyer,
      { listing: scene.ads[0] },
      code,
      "STL-1",
    );

    const standing = await standingOf(scene.buyer, "STL-1");
    const list = msgObjects(standing["list"], "STL-1: the strikes");
    expect(list, "STL-1: one strike, of the hidden message's code, at step 1").toMatchObject([
      { track: "messaging", code, step: 1, severe: false },
    ]);
    expect(standing["strikes"], "STL-1: one strike in all").toBe(1);
    expect(standing["frozen"], "STL-1: a rule code does not freeze").toBe(false);
    expect(
      msgObject(standing["messaging"], "STL-1: messaging track"),
      "STL-1: a first strike warns and sets no limit",
    ).toMatchObject({ strikes: 1, limit_ends: null });

    // Warned, not limited: the next message goes in (it waits for the judge).
    const next = await msgSend(reap, request, scene.buyer, {
      conversation: hidden.conversation,
      client_id: randomUUID(),
      text: `A second message ${msgNonce()}`,
    });
    expect(next.status, `STL-1: strike 1 limits nothing ${JSON.stringify(next.body)}`).toBe(200);

    // One appeal: the strike's person, a sentence, level 1; the same strike again is refused.
    const strike = String(list[0]?.["id"]);
    const person = await asPerson(scene.buyer);
    const appealed = doorAnswer(
      await person.rpc("appeal_strike", { p_strike: strike, p_sentence: APPEAL_SENTENCE }),
      "STL-1: the appeal",
    );
    expect(appealed, "STL-1: the appeal's answer").toMatchObject({ ok: true, level: 1 });
    await refusalOf(
      scene.buyer,
      "appeal_strike",
      { p_strike: strike, p_sentence: APPEAL_SENTENCE },
      "alreadyAppealed",
      "STL-1: a second appeal",
    );
    const appeals = await adminClient()
      .from("screening_appeals")
      .select("state, item_kind, level, appellant_id")
      .eq("item_id", hidden.id);
    expect(appeals.error, "STL-1: reading the appeal").toBeNull();
    expect(appeals.data, "STL-1: one open appeal of the message by its sender").toEqual([
      { state: "open", item_kind: "message", level: 1, appellant_id: scene.buyer.id },
    ]);
  });

  test("STL-2 a second strike within the window gives a limit of seven days: the next message is refused messagingLimited and the limit's end is read", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const one = await hiddenMessage(
      request,
      scene.buyer,
      { listing: scene.ads[0] },
      code,
      "STL-2a",
    );
    await hiddenMessage(request, scene.buyer, { conversation: one.conversation }, code, "STL-2b");

    const standing = await standingOf(scene.buyer, "STL-2");
    expect(
      msgObjects(standing["list"], "STL-2: the strikes").map((entry) => entry["step"]),
      "STL-2: two strikes, the newest first: step 2 then step 1",
    ).toEqual([2, 1]);
    const messaging = msgObject(standing["messaging"], "STL-2: messaging track");
    expect(messaging["strikes"], "STL-2: two strikes on the track").toBe(2);
    const ends = Date.parse(String(messaging["limit_ends"]));
    expect(Number.isNaN(ends), `STL-2: a limit's end ${String(messaging["limit_ends"])}`).toBe(
      false,
    );
    expect(
      Math.abs(ends - (Date.now() + SEVEN_DAYS)),
      "STL-2: the limit ends seven days from now",
    ).toBeLessThan(3_600_000);

    const refused = await msgSend(reap, request, scene.buyer, {
      conversation: one.conversation,
      client_id: randomUUID(),
      text: `A third message ${msgNonce()}`,
    });
    expect(refused, "STL-2: the route refuses with the code").toEqual({
      status: 422,
      body: { error: "messagingLimited" },
    });
    const stored = await adminClient()
      .from("messages")
      .select("id")
      .eq("conversation_id", one.conversation);
    expect(stored.error, "STL-2: counting the conversation's messages").toBeNull();
    expect(stored.data, "STL-2: the refused message was not stored").toHaveLength(2);
  });

  test("STL-3 a limited person still reads the conversation: the messages, with open false", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const one = await hiddenMessage(
      request,
      scene.buyer,
      { listing: scene.ads[0] },
      code,
      "STL-3a",
    );
    await hiddenMessage(request, scene.buyer, { conversation: one.conversation }, code, "STL-3b");
    const limited = await standingOf(scene.buyer, "STL-3");
    expect(
      msgObject(limited["messaging"], "STL-3: messaging track")["limit_ends"],
      "STL-3: the precondition, a limit",
    ).not.toBeNull();

    const read = await conversationReadBy(
      scene.buyer,
      one.conversation,
      "STL-3: the limited person reads",
    );
    expect(read.messages, "STL-3: both own messages, as the sender reads them").toMatchObject([
      { seq: 1, mine: true, state: "hidden" },
      { seq: 2, mine: true, state: "hidden" },
    ]);
    expect(read.open, "STL-3: the conversation is closed to them").toBe(false);
    const other = await conversationReadBy(
      scene.seller,
      one.conversation,
      "STL-3: the other person reads",
    );
    expect(other.messages, "STL-3: the other person reads none of the hidden words").toEqual([]);
  });

  test("STL-4 a strike on the messaging track closes Show contact to the person who carries it and to no one else: the door refuses contactHeld to them alone", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const listing = String(scene.ads[0]);
    const person = await asPerson(scene.buyer);
    const reads = async (what: string) =>
      doorAnswer(await person.rpc("reveal_listing_contact", { p_public_id: listing }), what);

    // Positive control: with no strike the viewer reads the ad's contact channels.
    const before = await reads("STL-4: before any strike");
    expect(before["channels"], "STL-4: the control read the channels").toBeDefined();

    // The SELLER carries a strike on the messaging track (proven by their own standing): a clean buyer
    // still reads the contact of the seller's ad. A seller's strike never closes Show contact (DEC-710).
    const { conversation } = await bothWritten(request, scene);
    await hiddenMessage(request, scene.seller, { conversation }, code, "STL-4 seller");
    expect(
      msgObject(
        (await standingOf(scene.seller, "STL-4 seller"))["messaging"],
        "STL-4: seller track",
      ),
      "STL-4: the seller carries a messaging strike",
    ).toMatchObject({ strikes: 1 });
    const sellerStruck = await reads("STL-4: the seller carries a strike");
    expect(
      sellerStruck["channels"],
      "STL-4: a clean buyer reads a struck seller's contact",
    ).toBeDefined();

    // The buyer carries a strike on the POSTING track alone (the ladder's own writer, on this scratch
    // person): the contact is still read. A refused ad does not close Show contact (DEC-710).
    const posted = await adminClient().rpc("standing_apply", {
      p_person: scene.buyer.id,
      p_track: "posting",
      p_cause_kind: "listing",
      p_cause_item: randomUUID(),
      p_code: code,
    });
    expect(posted.error, "STL-4: the posting strike").toBeNull();
    expect(posted.data, "STL-4: the first strike warns").toBe("warned");
    const standing = await standingOf(scene.buyer, "STL-4 buyer");
    expect(msgObject(standing["posting"], "STL-4: posting track")).toMatchObject({ strikes: 1 });
    expect(msgObject(standing["messaging"], "STL-4: messaging track")).toMatchObject({
      strikes: 0,
    });
    const postingOnly = await reads("STL-4: the buyer carries a posting strike alone");
    expect(postingOnly["channels"], "STL-4: a posting strike alone closes nothing").toBeDefined();

    // The buyer's own strike on the messaging track closes it, for them alone.
    await hiddenMessage(request, scene.buyer, { conversation }, code, "STL-4 buyer");
    // A shell door's raised refusal: the call's error begins with the code and there is no answer.
    const held = await person.rpc("reveal_listing_contact", { p_public_id: listing });
    expect(held.data, "STL-4: a refusal carries no answer").toBeNull();
    expect(held.error, "STL-4: Show contact is held while a strike lasts").toContain("contactHeld");
  });

  test("BER-1 a block refuses both people's next message with blocked, and the same block again changes nothing", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const { conversation } = await bothWritten(request, scene);
    const blocker = await asPerson(scene.buyer);
    expect(
      doorAnswer(
        await blocker.rpc("conversation_block", { p_conversation: conversation }),
        "BER-1",
      ),
      "BER-1: the block",
    ).toMatchObject({ ok: true, blocked: true });

    for (const [who, name] of [
      [scene.buyer, "the blocker"],
      [scene.seller, "the blocked person"],
    ] as const) {
      const refused = await msgSend(reap, request, who, {
        conversation,
        client_id: randomUUID(),
        text: `After the block ${msgNonce()}`,
      });
      expect(refused, `BER-1: ${name}'s next message is refused`).toEqual({
        status: 422,
        body: { error: "blocked" },
      });
    }
    await refusalOf(
      scene.buyer,
      "conversation_block",
      { p_conversation: conversation },
      "nothingChanged",
      "BER-1: the same block again",
    );
  });

  test("BER-2 the blocked person still reads the conversation, closed, and can report the blocker's message", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const { conversation, second } = await bothWritten(request, scene);
    const blocker = await asPerson(scene.seller);
    doorAnswer(await blocker.rpc("conversation_block", { p_conversation: conversation }), "BER-2");

    const blocked = await conversationReadBy(
      scene.buyer,
      conversation,
      "BER-2: the blocked person reads",
    );
    expect(blocked.messages, "BER-2: both delivered messages are read").toMatchObject([
      { seq: 1, mine: true, state: "delivered" },
      { seq: 2, mine: false, state: "delivered" },
    ]);
    expect(blocked.open, "BER-2: the conversation reads closed, never blocked").toBe(false);
    expect(blocked.blockedByMe, "BER-2: the blocked person did not block").toBe(false);
    const mine = await conversationReadBy(scene.seller, conversation, "BER-2: the blocker reads");
    expect(mine.blockedByMe, "BER-2: the blocker's own mark").toBe(true);

    const reported = doorAnswer(
      await (
        await asPerson(scene.buyer)
      ).rpc("conversation_report", {
        p_conversation: conversation,
        p_seq: 2,
        p_reason: "spam",
      }),
      "BER-2: the report",
    );
    expect(typeof reported["case"], "BER-2: the report made a case").toBe("string");
    const found = await adminClient()
      .from("staff_cases")
      .select("kind, state, reporter_id, person_id, message_id")
      .eq("id", String(reported["case"]));
    expect(found.error, "BER-2: reading the case").toBeNull();
    expect(found.data, "BER-2: a report in review of the blocker's message").toEqual([
      {
        kind: "report",
        state: "review",
        reporter_id: scene.buyer.id,
        person_id: scene.seller.id,
        message_id: second.id,
      },
    ]);
  });

  test("BER-3 end closes the conversation for both people with no penalty: each reads it, neither writes, no strike", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const { conversation } = await bothWritten(request, scene);
    const ender = await asPerson(scene.buyer);
    expect(
      doorAnswer(await ender.rpc("conversation_end", { p_conversation: conversation }), "BER-3"),
      "BER-3: the end",
    ).toMatchObject({ ok: true, ended: true });

    for (const [who, name] of [
      [scene.buyer, "the one who ended it"],
      [scene.seller, "the other person"],
    ] as const) {
      const refused = await msgSend(reap, request, who, {
        conversation,
        client_id: randomUUID(),
        text: `After the end ${msgNonce()}`,
      });
      expect(refused, `BER-3: ${name} writes nothing`).toEqual({
        status: 422,
        body: { error: "conversationEnded" },
      });
      const read = await conversationReadBy(who, conversation, `BER-3: ${name} reads`);
      expect(read.messages, `BER-3: ${name} keeps both messages`).toHaveLength(2);
      expect(read.open, `BER-3: ${name} reads it closed`).toBe(false);
      expect(
        (await standingOf(who, `BER-3: ${name}`))["strikes"],
        `BER-3: ending gave ${name} no strike`,
      ).toBe(0);
    }
    await refusalOf(
      scene.seller,
      "conversation_end",
      { p_conversation: conversation },
      "nothingChanged",
      "BER-3: ending it again",
    );
  });

  test("BER-4 a report reaches the review, the judge reads the message again, and the reporter is told when the case closes", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const { conversation, second } = await bothWritten(request, scene);
    const reported = doorAnswer(
      await (
        await asPerson(scene.buyer)
      ).rpc("conversation_report", { p_conversation: conversation, p_seq: 2, p_reason: "scam" }),
      "BER-4: the report",
    );
    const reportCase = String(reported["case"]);
    const jobs = await adminClient()
      .from("screening_jobs")
      .select("state, item_kind")
      .eq("item_id", second.id)
      .eq("state", "queued");
    expect(jobs.error, "BER-4: reading the message's jobs").toBeNull();
    expect(jobs.data, "BER-4: the report queued the message to be read again").toEqual([
      { state: "queued", item_kind: "message" },
    ]);

    // Settling before the re-read ends changes nothing; after the judge hides the message it confirms.
    const early = await adminClient().rpc("message_report_settle", {
      p_case: reportCase,
      p_staff: false,
    });
    expect(early.error, "BER-4: settling early").toBeNull();
    expect(early.data, "BER-4: the re-read has not ended").toBe("pending");

    await msgJudgeHide(second.id, code, "BER-4");
    expect(
      await msgNotices(scene.buyer.id, "messages.report_closed", "BER-4 before"),
      "BER-4: the reporter is told nothing while the case is open",
    ).toEqual([]);

    const settled = await adminClient().rpc("message_report_settle", {
      p_case: reportCase,
      p_staff: false,
    });
    expect(settled.error, "BER-4: settling").toBeNull();
    expect(settled.data, "BER-4: the case closes confirmed").toBe("confirmed");
    const closed = await adminClient()
      .from("staff_cases")
      .select("state, outcome")
      .eq("id", reportCase);
    expect(closed.error, "BER-4: reading the case").toBeNull();
    expect(closed.data, "BER-4: closed, confirmed").toEqual([
      { state: "closed", outcome: "confirmed" },
    ]);
    const told = await msgNotices(scene.buyer.id, "messages.report_closed", "BER-4 after");
    expect(told, "BER-4: the reporter is told once").toHaveLength(1);
    expect(JSON.stringify(told[0]?.facts), "BER-4: the notice names the decision").toContain(
      "confirmed",
    );
  });

  /** How many notices a person holds, of any event. */
  async function noticeCount(person: TestUser, what: string) {
    const read = await adminClient().from("notices").select("id").eq("user_id", person.id);
    expect(read.error, `${what}: counting the notices`).toBeNull();
    return (read.data ?? []).length;
  }

  test("SEC3-B2 a hidden message a person releases while its sender is blocked stays hidden as releasedUndelivered: the strike ends, the sender is told, the receiver gets nothing", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const code = await plantPolicyCode(scene.market, "rule");
    const message = {
      listing: scene.ads[0],
      client_id: randomUUID(),
      text: `SEC3-B2 ${msgNonce()}`,
    };
    const sent = await msgSend(reap, request, scene.buyer, message);
    expect(sent.status, `SEC3-B2: the message ${JSON.stringify(sent.body)}`).toBe(200);
    const stored = await msgRead(sent.body, "SEC3-B2");
    await msgJudgeHide(stored.id, code, "SEC3-B2");
    doorAnswer(
      await (
        await asPerson(scene.seller)
      ).rpc("conversation_block", { p_conversation: stored.conversation }),
      "SEC3-B2: the block",
    );
    const sellerNotices = await noticeCount(scene.seller, "SEC3-B2 before");

    const decider = await scratchStaffer(roles, [
      ["screening", "decide"],
      ["admin_panel", "access"],
    ]);
    reviewed.push(stored.id);
    const released = doorAnswer(
      await decider.staff.rpc("admin_message_decision_reverse", {
        p_message: stored.id,
        p_reason: "A scratch reason for the test",
      }),
      "SEC3-B2: the release",
    );
    expect(released["state"], "SEC3-B2: the door says the message stays hidden").toBe("hidden");

    expect(await msgNow(stored.id, "SEC3-B2"), "SEC3-B2: hidden, never delivered").toMatchObject({
      state: "hidden",
      hidden_code: "releasedUndelivered",
      delivered_at: null,
    });
    const strikes = await adminClient()
      .from("standing_strikes")
      .select("overturned_at")
      .eq("item_id", stored.id);
    expect(strikes.error, "SEC3-B2: reading the strike").toBeNull();
    expect(strikes.data, "SEC3-B2: the one strike").toHaveLength(1);
    expect(strikes.data?.[0]?.overturned_at, "SEC3-B2: the strike ended").not.toBeNull();
    expect(
      await msgNotices(scene.buyer.id, "appeal.result", "SEC3-B2"),
      "SEC3-B2: the sender is told",
    ).toHaveLength(1);
    expect(
      await noticeCount(scene.seller, "SEC3-B2 after"),
      "SEC3-B2: the receiver gets no notice",
    ).toBe(sellerNotices);

    // The sender's retry of the same send reads the stored word (the block lifted, as staff lift it).
    const lifted = await adminClient()
      .from("conversation_blocks")
      .update({ lifted_at: new Date().toISOString() })
      .eq("conversation_id", stored.conversation);
    expect(lifted.error, "SEC3-B2: lifting the block").toBeNull();
    const replay = await msgSend(reap, request, scene.buyer, message);
    expect(replay.status, `SEC3-B2: the retry ${JSON.stringify(replay.body)}`).toBe(200);
    expect(replay.body, "SEC3-B2: the retry").toMatchObject({
      state: "hidden",
      code: "releasedUndelivered",
      replay: true,
    });
  });

  /** The conversation as the tables hold it: its row, the party rows, the messages and their jobs. */
  async function heldOf(conversation: string, messages: string[], what: string) {
    const db = adminClient();
    const row = await db.from("conversations").select("*").eq("id", conversation).single();
    const parties = await db
      .from("conversation_parties")
      .select("user_id, role, last_seen_seq, archived_at, ended_at")
      .eq("conversation_id", conversation)
      .order("role", { ascending: true });
    const said = await db
      .from("messages")
      .select("seq, state, body, hidden_code")
      .eq("conversation_id", conversation)
      .order("seq", { ascending: true });
    const jobs = await db
      .from("screening_jobs")
      .select("id")
      .in("item_id", messages)
      .order("id", { ascending: true });
    expect(row.error, `${what}: reading the conversation`).toBeNull();
    expect(parties.error, `${what}: reading its parties`).toBeNull();
    expect(said.error, `${what}: reading its messages`).toBeNull();
    expect(jobs.error, `${what}: reading their jobs`).toBeNull();
    return { row: row.data, parties: parties.data, said: said.data, jobs: jobs.data };
  }

  /** The reporter's cases, as staff will read them. */
  async function casesBy(reporter: TestUser, what: string) {
    const found = await adminClient()
      .from("staff_cases")
      .select("kind, state, reason, note, person_id, message_id")
      .eq("reporter_id", reporter.id);
    expect(found.error, `${what}: reading the cases`).toBeNull();
    return found.data ?? [];
  }

  test("RPM-1 a minor report opens a case that waits for the under-18 check, and neither person's standing or conversation changes", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const { conversation, first, second } = await bothWritten(request, scene);
    const both = [first.id, second.id];
    const before = await heldOf(conversation, both, "RPM-1 before");

    doorAnswer(
      await (
        await asPerson(scene.buyer)
      ).rpc("conversation_report", { p_conversation: conversation, p_seq: 2, p_reason: "minor" }),
      "RPM-1: the report",
    );

    expect(
      await casesBy(scene.buyer, "RPM-1"),
      "RPM-1: a case at once, waiting for the under-18 check (DEC-725), with no note",
    ).toEqual([
      {
        kind: "report",
        state: "review",
        reason: "minor",
        note: null,
        person_id: scene.seller.id,
        message_id: second.id,
      },
    ]);
    expect(
      await heldOf(conversation, both, "RPM-1 after"),
      "RPM-1: the conversation, its parties and its messages as they were, and no job queued",
    ).toEqual(before);
    for (const [who, name] of [
      [scene.buyer, "the reporter"],
      [scene.seller, "the reported person"],
    ] as const) {
      expect(
        (await standingOf(who, `RPM-1: ${name}`))["strikes"],
        `RPM-1: ${name} has no strike`,
      ).toBe(0);
      expect(
        (await conversationReadBy(who, conversation, `RPM-1: ${name} reads`)).open,
        `RPM-1: the conversation stays open to ${name}`,
      ).toBe(true);
    }
  });

  test("RPM-2 a note with a reason other than other is refused and writes nothing; with other it is kept", async ({
    request,
  }) => {
    const scene = await msgScene(reap, 1);
    const { conversation, second } = await bothWritten(request, scene);
    const buyer = await asPerson(scene.buyer);
    const note = `Please look at this ${msgNonce()}`;
    const report = { p_conversation: conversation, p_seq: 2, p_note: note };
    for (const reason of ["scam", "harassment", "spam", "minor"]) {
      await refusalOf(
        scene.buyer,
        "conversation_report",
        { ...report, p_reason: reason },
        "badValue:note",
        `RPM-2: a note with ${reason}`,
      );
    }
    expect(await casesBy(scene.buyer, "RPM-2 refused"), "RPM-2: no case").toEqual([]);

    doorAnswer(
      await buyer.rpc("conversation_report", { ...report, p_reason: "other" }),
      "RPM-2: with other",
    );
    expect(await casesBy(scene.buyer, "RPM-2 other"), "RPM-2: the note is kept").toMatchObject([
      { reason: "other", note, message_id: second.id },
    ]);
  });
});
