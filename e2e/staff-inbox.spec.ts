import { createHash, randomBytes, randomUUID } from "node:crypto";

import type { APIRequestContext } from "@playwright/test";

import { minorAppealStandIn, minorCheckStandIn } from "../src/server/age/age-tasks";
import { statesOwnAge, type AgePhrase } from "../src/server/age/age-words";
import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import {
  messagingReap,
  msgDeliver,
  msgFirst,
  msgNonce,
  msgObjects,
  msgOpenings,
  msgPayload,
  msgRead,
  msgScene,
  msgSend,
  msgText,
  reapMessaging,
  reapOpenings,
  type MsgScene,
} from "./helpers/messages-scene";
import { freshMember, scratchStaffer } from "./helpers/screening-paths";
import { adminClient, type TestUser } from "./helpers/users";

/**
 * CURSOR STAGE 3 X2 — THE STAFF DESKS' CASES AND THE UNDER-18 RULE, ON SCRATCH ROWS (SIB-1..5).
 *
 * The doors are called as the member and as a staff member holding exactly the desk's permissions.
 *
 * THE UNDER-18 RULE WITHOUT THE MODEL. `age_check` ships off and a test never turns a site switch on
 * (G27), so the minute job would send every stated age to a person: the test does what the job does
 * (the word check of src/server/age over the seeded phrases, `age_words_done`, `minor_to_person`,
 * `minor_appeal_to_person`) and a staff member decides. The model's own pause and grant are the
 * migration's proofs and the MPA unit tests.
 */

const REASON = "A scratch reason for the test";

test.describe("STAFF — the desks' cases and the under-18 rule (stage 3, x2)", () => {
  const reap = messagingReap();
  const conversations: string[] = [];
  const contactCases: string[] = [];
  const stated: string[] = [];
  /** The scratch markets a test switched the under-18 AI on for. */
  const switched: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    const persons = reap.people.slice();
    if (persons.length > 0) {
      const checks = await db.from("age_checks").delete().in("person_id", persons);
      if (checks.error) throw new Error(`[e2e:sib] the checks: ${checks.error.message}`);
    }
    if (stated.length > 0) {
      const queued = await db.from("age_word_queue").delete().in("item_id", stated.splice(0));
      if (queued.error) throw new Error(`[e2e:sib] the word queue: ${queued.error.message}`);
    }
    if (contactCases.length > 0) {
      const gone = await db.from("staff_cases").delete().in("id", contactCases.splice(0));
      if (gone.error) throw new Error(`[e2e:sib] the contact cases: ${gone.error.message}`);
    }
    if (switched.length > 0) {
      const off = await db
        .from("ai_feature_markets")
        .delete()
        .in("country_code", switched.splice(0));
      if (off.error) throw new Error(`[e2e:sib] the market's switch: ${off.error.message}`);
    }
    await reapOpenings(conversations.splice(0));
    await reapMessaging(reap);
  });

  /** A signed-in person's help case, opened through their own door. */
  async function helpCase(words: string) {
    const member = await freshMember();
    reap.people.push(member.id);
    const caller = await asPerson(member);
    const opened = doorAnswer(
      await caller.rpc("case_open", {
        p_kind: "help",
        p_subject: "A scratch question",
        p_text: words,
        p_client: randomUUID(),
      }),
      "opening the case",
    );
    return { member, caller, id: msgText(opened["case"], "the case") };
  }

  async function caseRow(id: string) {
    const read = await adminClient()
      .from("staff_cases")
      .select("state, owner_id, outcome, decision, last_seq")
      .eq("id", id)
      .single();
    expect(read.error, "reading the case").toBeNull();
    return read.data;
  }

  const supportDesk = () =>
    scratchStaffer(reap.screening.roles, [
      ["support", "view"],
      ["support", "work"],
    ]);

  async function refused(caller: RestCaller, door: string, args: object, code: string) {
    const call = await caller.rpc(door, { ...args });
    expect(call.data, `${door}: a refusal carries no answer`).toBeNull();
    expect(call.error, `${door}: refused ${code}`).toContain(code);
  }

  test("SIB-1 a signed-in person opens a help case and reads staff's reply but never the note", async () => {
    const words = `How do I change my city? ${msgNonce()}`;
    const { caller, id } = await helpCase(words);
    const staffer = await supportDesk();
    const reply = `In your account settings ${msgNonce()}`;
    const note = `A note among staff ${msgNonce()}`;
    doorAnswer(
      await staffer.staff.rpc("admin_case_reply", {
        p_case: id,
        p_text: reply,
        p_client: randomUUID(),
      }),
      "SIB-1: the reply",
    );
    doorAnswer(
      await staffer.staff.rpc("admin_case_note", {
        p_case: id,
        p_text: note,
        p_client: randomUUID(),
      }),
      "SIB-1: the note",
    );

    const mine = msgPayload(await caller.rpc("my_case", { p_case: id }), "SIB-1: my case");
    expect(
      msgObjects(mine["letters"], "SIB-1: the letters"),
      "SIB-1: their letter and the reply",
    ).toMatchObject([
      { author: "person", text: words },
      { author: "staff", text: reply },
    ]);
    expect(JSON.stringify(mine), "SIB-1: never the note").not.toContain(note);
    expect((await caseRow(id))?.last_seq, "SIB-1: the note stands on the case").toBe(3);
  });

  test("SIB-2 a staff member of the support desk takes, answers and closes it and one of another desk is refused", async () => {
    const { id } = await helpCase(`Where is my ad? ${msgNonce()}`);
    const other = await scratchStaffer(reap.screening.roles, [
      ["legal_requests", "view"],
      ["legal_requests", "work"],
    ]);
    await refused(other.staff, "admin_case_take", { p_case: id }, "permissionDenied");
    await refused(
      other.staff,
      "admin_case_reply",
      { p_case: id, p_text: "Not my desk", p_client: randomUUID() },
      "permissionDenied",
    );
    expect(await caseRow(id), "SIB-2: the refusals changed nothing").toMatchObject({
      state: "new",
      owner_id: null,
      last_seq: 1,
    });

    const staffer = await supportDesk();
    doorAnswer(await staffer.staff.rpc("admin_case_take", { p_case: id }), "SIB-2: taking");
    doorAnswer(
      await staffer.staff.rpc("admin_case_reply", {
        p_case: id,
        p_text: `It is in review ${msgNonce()}`,
        p_client: randomUUID(),
      }),
      "SIB-2: answering",
    );
    doorAnswer(
      await staffer.staff.rpc("admin_case_state", {
        p_case: id,
        p_state: "closed",
        p_note: "Answered",
      }),
      "SIB-2: closing",
    );
    expect(await caseRow(id), "SIB-2: closed and theirs").toMatchObject({
      state: "closed",
      owner_id: staffer.id,
    });
  });

  test("SIB-3 a signed-out Contact case is unanswerable until its address confirms", async ({
    request,
  }) => {
    // The route's own function, with a token this test made: the route mails it and keeps its hash.
    const token = randomBytes(32).toString("base64url");
    // The generated type calls the argument text; the door takes null for a signed-out person.
    const signedOut = (): string | null => null;
    const opened = await adminClient().rpc("case_contact_open", {
      p_person: signedOut() as string,
      p_email: `e2e-sib3-${msgNonce()}@example.test`,
      p_subject: "A scratch contact",
      p_text: `I cannot sign in ${msgNonce()}`,
      p_language: "en",
      p_token_hash: createHash("sha256").update(token).digest("hex"),
      p_client: randomUUID(),
    });
    expect(opened.error, "SIB-3: opening").toBeNull();
    const id = msgText(
      msgPayload({ data: opened.data, error: null }, "SIB-3: the answer")["case"],
      "SIB-3: the case",
    );
    contactCases.push(id);

    const staffer = await supportDesk();
    const reply = { p_case: id, p_text: `Try again ${msgNonce()}`, p_client: randomUUID() };
    await refused(staffer.staff, "admin_case_reply", reply, "addressUnconfirmed");
    expect((await caseRow(id))?.last_seq, "SIB-3: no letter was written").toBe(1);

    // The confirm dial counts by address and the repeat lane runs this often: each press has its own.
    const confirmed = await request.post(`/api/public/contact/confirm?token=${token}`, {
      headers: { "x-forwarded-for": `198.51.100.1-sib3-${randomBytes(6).toString("hex")}` },
    });
    expect(confirmed.status(), "SIB-3: the link").toBe(200);
    doorAnswer(await staffer.staff.rpc("admin_case_reply", reply), "SIB-3: answering");
    expect(await caseRow(id), "SIB-3: answered").toMatchObject({ state: "answered", last_seq: 2 });
  });

  /** The age the site's phrases find in `words` under the market's adult age (the job's word check). */
  async function wordCheck(words: string, market: string) {
    const db = adminClient();
    const rows = await db
      .from("age_phrases")
      .select("kind, form")
      .eq("language", "en")
      .eq("is_on", true)
      .is("country_code", null);
    expect(rows.error, "reading the phrases").toBeNull();
    const phrases = (rows.data ?? []).flatMap((row): AgePhrase[] =>
      row.kind === "age" || row.kind === "school" ? [{ kind: row.kind, form: row.form }] : [],
    );
    const age = await db.rpc("screening_dial", { p_dial: "standing_min_age", p_country: market });
    expect(age.error, "reading the adult age").toBeNull();
    return statesOwnAge(words, phrases, Number(age.data));
  }

  /**
   * The person `sender` states an age in a delivered message, and the word check finds it: the
   * message's check, waiting.
   */
  async function statedCheck(
    request: APIRequestContext,
    scene: MsgScene,
    sender: TestUser,
    conversation: string,
    years: number,
  ) {
    const words = `I am ${years} years old ${msgNonce()}`;
    const sent = await msgSend(reap, request, sender, {
      conversation,
      client_id: randomUUID(),
      text: words,
    });
    expect(sent.status, `stating an age ${JSON.stringify(sent.body)}`).toBe(200);
    const message = (await msgRead(sent.body, "the stated age")).id;
    stated.push(message);
    await msgDeliver(message);

    const db = adminClient();
    expect(await wordCheck(words, scene.market.code), "the word check finds it").toBe(true);
    const queued = await db.from("age_word_queue").select("turn").eq("item_id", message);
    expect(queued.error, "reading the word queue").toBeNull();
    for (const row of queued.data ?? []) {
      const done = await db.rpc("age_words_done", {
        p_kind: "message",
        p_item: message,
        p_turn: row.turn,
        p_found: true,
      });
      expect(done.error, "the word check's answer").toBeNull();
    }
    const check = await db.from("age_checks").select("id").eq("item_id", message).single();
    expect(check.error, "the message has its check").toBeNull();
    return { words, message, check: msgText(check.data?.id, "check") };
  }

  /** As `statedCheck`, then the job's step with `age_check` off: the standing desk's case. */
  async function statesAge(
    request: APIRequestContext,
    scene: MsgScene,
    sender: TestUser,
    conversation: string,
    years: number,
  ) {
    const found = await statedCheck(request, scene, sender, conversation, years);
    const db = adminClient();
    const moved = await db.rpc("minor_to_person", { p_check: found.check });
    expect(moved.error, "to a person").toBeNull();
    const read = await db
      .from("age_checks")
      .select("case_id")
      .eq("item_id", found.message)
      .single();
    expect(read.error, "reading the check's case").toBeNull();
    return { words: found.words, case: msgText(read.data?.case_id, "the check's case") };
  }

  const standingDesk = () =>
    scratchStaffer(reap.screening.roles, [
      ["standing", "view"],
      ["standing", "decide"],
      ["conversations", "view"],
      ["conversations", "read"],
    ]);

  /** A conversation a buyer opened, its ad's seller the one who will state an age. */
  async function talking(request: APIRequestContext) {
    const scene = await msgScene(reap, 1);
    const first = await msgFirst(reap, request, scene, `Is it still there? ${msgNonce()}`);
    conversations.push(first.conversation);
    return { scene, conversation: first.conversation };
  }

  async function sendAs(request: APIRequestContext, person: TestUser, conversation: string) {
    return msgSend(reap, request, person, {
      conversation,
      client_id: randomUUID(),
      text: `Hello ${msgNonce()}`,
    });
  }

  async function livePause(person: string) {
    const read = await adminClient()
      .from("minor_pauses")
      .select("id")
      .eq("person_id", person)
      .is("ended_at", null);
    expect(read.error, "reading the pause").toBeNull();
    return read.data?.[0]?.id ?? null;
  }

  /** The seller's appeal of the live pause, then the step a kept or switched-off reading takes. */
  async function appeal(person: TestUser) {
    const answer = doorAnswer(
      await (
        await asPerson(person)
      ).rpc("minor_appeal_open", { p_statement: "I am an adult; the number was a mistake." }),
      "the appeal",
    );
    expect(answer["appeal"], "the appeal waits to be read").toBe("reading");
    const moved = await adminClient().rpc("minor_appeal_to_person", {
      p_pause: msgText(await livePause(person.id), "the pause"),
    });
    expect(moved.error, "the appeal goes to a person").toBeNull();
  }

  test("SIB-4 a stated age under 18 pauses posting and messaging; a granted appeal ends it; a kept one waits in the staff's open cases, is read whole and released", async ({
    request,
  }) => {
    const { scene, conversation } = await talking(request);
    const seller = scene.seller;
    const ad = await adminClient()
      .from("listings")
      .select("id")
      .eq("public_id", String(scene.ads[0]))
      .single();
    expect(ad.error, "reading the ad").toBeNull();
    const adId = msgText(ad.data?.id, "the ad");
    const edit = async (value: string) =>
      (await asPerson(seller)).rpc("edit_my_listing", {
        p_listing_id: adId,
        p_changes: { contact_pref: { messages: true, phone: { show: true, value } } },
      });

    const staffer = await standingDesk();
    const first = await statesAge(request, scene, seller, conversation, 15);
    const pause = (caseId: string, evidence: string) =>
      staffer.staff.rpc("admin_standing_decide", {
        p_case: caseId,
        p_decision: "pause",
        p_reason: REASON,
        p_evidence: evidence,
      });
    doorAnswer(await pause(first.case, "I am 15 years old"), "SIB-4: the pause");

    expect(await sendAs(request, seller, conversation), "SIB-4: the paused send").toEqual({
      status: 422,
      body: { error: "frozen" },
    });
    expect(await sendAs(request, scene.buyer, conversation), "SIB-4: a send to them").toEqual({
      status: 422,
      body: { error: "blocked" },
    });
    expect((await edit("+251911000001")).error, "SIB-4: posting").toContain("postingHeld");

    await appeal(seller);
    doorAnswer(
      await staffer.staff.rpc("admin_standing_decide", {
        p_case: first.case,
        p_decision: "release",
        p_reason: REASON,
      }),
      "SIB-4: the grant",
    );
    expect(await livePause(seller.id), "SIB-4: the pause ended").toBeNull();
    expect((await sendAs(request, seller, conversation)).status, "SIB-4: writing again").toBe(200);
    expect((await edit("+251911000002")).error, "SIB-4: posting again").toBeNull();

    const second = await statesAge(request, scene, seller, conversation, 16);
    doorAnswer(await pause(second.case, "I am 16 years old"), "SIB-4: the second pause");
    await appeal(seller);
    const open = msgPayload(
      await staffer.staff.rpc("admin_standing_cases", { p_state: "open", p_kind: "minor" }),
      "SIB-4: the open cases",
    );
    expect(
      msgObjects(open["rows"], "SIB-4: rows").find((row) => row["id"] === second.case),
      "SIB-4: it waits with its appeal",
    ).toMatchObject({ person: seller.id, appeal: true });

    const whole = doorAnswer(
      await staffer.staff.rpc("admin_conversation_open", {
        p_conversation: conversation,
        p_reason: REASON,
        p_case: second.case,
      }),
      "SIB-4: the conversation",
    );
    const texts = msgObjects(whole["messages"], "SIB-4: messages").map((row) => row["text"]);
    expect(texts, "SIB-4: the whole conversation").toEqual(
      expect.arrayContaining([first.words, second.words]),
    );
    expect(await msgOpenings(conversation, "SIB-4"), "SIB-4: logged for the case").toMatchObject([
      { staff_id: staffer.id, case_id: second.case },
    ]);
    doorAnswer(
      await staffer.staff.rpc("admin_standing_decide", {
        p_case: second.case,
        p_decision: "release",
        p_reason: REASON,
      }),
      "SIB-4: the release",
    );
    expect(await livePause(seller.id), "SIB-4: released").toBeNull();
  });

  test("SIB-5 a cleared one leaves no mark", async ({ request }) => {
    const { scene, conversation } = await talking(request);
    const seller = scene.seller;
    const found = await statesAge(request, scene, seller, conversation, 15);
    const staffer = await standingDesk();
    doorAnswer(
      await staffer.staff.rpc("admin_standing_decide", {
        p_case: found.case,
        p_decision: "clear",
        p_reason: REASON,
      }),
      "SIB-5: clearing",
    );
    expect(await caseRow(found.case), "SIB-5: closed as unfounded").toMatchObject({
      state: "closed",
      outcome: "cleared",
    });
    const db = adminClient();
    const pauses = await db.from("minor_pauses").select("id").eq("person_id", seller.id);
    const strikes = await db.from("standing_strikes").select("id").eq("person_id", seller.id);
    expect(pauses.error, "SIB-5: reading the pauses").toBeNull();
    expect(pauses.data, "SIB-5: no pause").toEqual([]);
    expect(strikes.error, "SIB-5: reading the strikes").toBeNull();
    expect(strikes.data, "SIB-5: no strike").toEqual([]);
    expect((await sendAs(request, seller, conversation)).status, "SIB-5: writing").toBe(200);
  });

  test("SIB-6 where a market's switch is on, the AI pauses on the person's own words, and a granted appeal lifts it", async ({
    request,
  }) => {
    const { scene, conversation } = await talking(request);
    const seller = scene.seller;
    const db = adminClient();
    const market = scene.market.code;
    switched.push(market);
    const on = await db
      .from("ai_feature_markets")
      .insert({ feature: "age_check", country_code: market, enabled: true });
    expect(on.error, "SIB-6: the market's AI switch").toBeNull();
    const own = await db.from("screening_dials").insert({
      dial: "auto_decide.minor",
      country_code: market,
      value: 1,
      floor: 0,
      ceiling: 1,
      is_switch: true,
      sealed: true,
    });
    expect(own.error, "SIB-6: the market's own decisions").toBeNull();

    const found = await statedCheck(request, scene, seller, conversation, 15);
    const claimed = await db.rpc("minor_check_claim_core", { p_limit: 1, p_only: [found.check] });
    expect(claimed.error, "SIB-6: the check is taken").toBeNull();
    const taken = claimed.data?.[0];
    expect(taken?.own, "SIB-6: their own words").toBe(found.words);
    const read = minorCheckStandIn({ own: String(taken?.own) });
    const recorded = await db.rpc("minor_check_record", {
      p_check: found.check,
      p_claim: String(taken?.claim),
      p_outcome: read.outcome,
      p_quote: read.quote,
      p_reason: read.reason,
      p_note: read.note,
      p_version: "minor_check:1",
      p_model: "stand-in",
    });
    expect(recorded.error, "SIB-6: the answer is recorded").toBeNull();
    expect(recorded.data, "SIB-6: paused").toBe("paused");
    expect(await sendAs(request, seller, conversation), "SIB-6: the paused send").toEqual({
      status: 422,
      body: { error: "frozen" },
    });

    const statement = "e2e-minor-grant: I am an adult; the number was a mistake.";
    doorAnswer(
      await (await asPerson(seller)).rpc("minor_appeal_open", { p_statement: statement }),
      "SIB-6: the appeal",
    );
    const appealed = await db
      .from("minor_appeals")
      .select("id")
      .eq("pause_id", msgText(await livePause(seller.id), "the pause"))
      .single();
    expect(appealed.error, "SIB-6: reading the appeal").toBeNull();
    const appeals = await db.rpc("minor_appeal_claim_core", {
      p_limit: 1,
      p_only: [String(appealed.data?.id)],
    });
    expect(appeals.error, "SIB-6: the appeal is taken").toBeNull();
    const answer = minorAppealStandIn({ statement: String(appeals.data?.[0]?.statement) });
    const answered = await db.rpc("minor_appeal_record", {
      p_appeal: String(appealed.data?.id),
      p_claim: String(appeals.data?.[0]?.claim),
      p_outcome: answer.outcome,
      p_reason: answer.reason,
      p_note: answer.note,
      p_version: "minor_appeal:1",
      p_model: "stand-in",
    });
    expect(answered.error, "SIB-6: the answer is recorded").toBeNull();
    expect(answered.data, "SIB-6: granted").toBe("granted");
    expect(await livePause(seller.id), "SIB-6: the pause ended").toBeNull();
    expect((await sendAs(request, seller, conversation)).status, "SIB-6: writing again").toBe(200);
  });
});
