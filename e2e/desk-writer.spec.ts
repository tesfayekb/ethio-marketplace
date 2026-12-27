import { randomUUID } from "node:crypto";

import {
  deskAnswerStandIn,
  deskSortStandIn,
  deskWriteCheckStandIn,
  deskWriteStandIn,
} from "../src/server/desk/desk-tasks";
import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { msgNonce, msgObject, msgObjects, msgPayload, msgText } from "./helpers/messages-scene";
import {
  freshMember,
  reapScreening,
  scratchMarket,
  scratchStaffer,
  screeningReap,
} from "./helpers/screening-paths";
import { adminClient, type Permission } from "./helpers/users";

/**
 * CURSOR STAGE 3 X4 — THE HELP ANSWER WRITER ON SCRATCH ROWS (DWB-1..4).
 *
 * The desk assistant and the writer are switched on, and the writer's level set, for a scratch market
 * alone (G27: no test turns the site's own on), and every row goes in `afterEach`.
 *
 * THE MODEL'S PART. The harness holds no job secret, so the minute job is not dispatched here: the
 * test does what the job does, over the claim and record functions with the desk tasks' own stand-ins
 * (as SIB-6 does for the under-18 check). The sources the writer is given, and the checks on its
 * answer, are the unit tests `src/server/desk/writer*.test.ts`.
 */

const PANEL: Permission = ["admin_panel", "access"];
const DESK: readonly Permission[] = [PANEL, ["support", "view"], ["support", "work"]];
const ANSWERS: readonly Permission[] = [...DESK, ["support", "answers"]];
/** A stamp of the test's own: its marks never count for the bar of the stamp in use. */
const stampOf = () => `e2e-desk-writer-${msgNonce()}`;

test.describe("STAFF — the Help answer writer (stage 3, x4)", () => {
  const reap = screeningReap();
  const markets: string[] = [];
  const members: string[] = [];
  const cases: string[] = [];
  const notes: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    const check = (what: string, answer: { error: { message: string } | null }) => {
      if (answer.error) throw new Error(`[e2e:dwb] ${what}: ${answer.error.message}`);
    };
    if (cases.length > 0)
      check("the requests", await db.from("staff_cases").delete().in("id", cases.splice(0)));
    if (notes.length > 0)
      check("the notes", await db.from("desk_notes").delete().in("key", notes.splice(0)));
    if (markets.length > 0) {
      const codes = markets.splice(0);
      // the trials have no request to go with
      check("the trials", await db.from("desk_drafts").delete().in("home_country_code", codes));
      check("the level", await db.from("desk_writer_levels").delete().in("country_code", codes));
      check("the switch", await db.from("ai_feature_markets").delete().in("country_code", codes));
    }
    // a person still homed in a scratch market holds it
    if (members.length > 0)
      check(
        "the members' country",
        await db
          .from("user_directory")
          .update({ home_country_code: null })
          .in("user_id", members.splice(0)),
      );
    await reapScreening(reap);
  });

  /** A scratch market with the desk assistant on, and staff who set the writer's level to draft. */
  async function deskMarket() {
    const market = await scratchMarket();
    reap.markets.push(market);
    markets.push(market.code);
    const on = await adminClient()
      .from("ai_feature_markets")
      .insert({ feature: "desk_assistant", country_code: market.code, enabled: true });
    expect(on.error, "the market's switch").toBeNull();
    const staffer = await scratchStaffer(reap.roles, ANSWERS);
    doorAnswer(
      await staffer.staff.rpc("admin_desk_writer_set", {
        p_country: market.code,
        p_level: "draft",
      }),
      "the level",
    );
    return { code: market.code, staffer };
  }

  /** A signed-in person of the market asks for help through their own door. */
  async function helpRequest(market: string, words: string) {
    const member = await freshMember();
    members.push(member.id);
    const homed = await adminClient()
      .from("user_directory")
      .update({ home_country_code: market })
      .eq("user_id", member.id);
    expect(homed.error, "the member's country").toBeNull();
    const caller = await asPerson(member);
    const opened = doorAnswer(
      await caller.rpc("case_open", {
        p_kind: "help",
        p_subject: "A scratch question",
        p_text: words,
        p_client: randomUUID(),
      }),
      "opening the request",
    );
    const id = msgText(opened["case"], "the request");
    cases.push(id);
    return { caller, id };
  }

  /** The assistant's sort, which meets no approved answer. */
  async function sorted(id: string) {
    const db = adminClient();
    const claimed = await db.rpc("desk_assist_claim_core", { p_limit: 1, p_only: [id] });
    expect(claimed.error, "the sort is taken").toBeNull();
    const taken = claimed.data?.[0];
    const material = {
      kinds: taken?.kinds ?? [],
      subject: String(taken?.subject),
      letter: String(taken?.body),
      keys: [],
    };
    expect(deskAnswerStandIn(material).answer, "no approved answer").toBe("none");
    const sort = deskSortStandIn(material);
    const recorded = await db.rpc("desk_assist_record", {
      p_case: id,
      p_claim: String(taken?.claim),
      // the stand-in names the first kind it is shown; this letter asks for help
      p_kind: "help",
      p_language: sort.language,
      p_urgency: sort.urgency,
      p_summary: sort.summary,
    });
    expect(recorded.error, "the sort is recorded").toBeNull();
    expect(recorded.data, "sorted, and left to the writer").toBe("sorted");
  }

  /**
   * The writer's step over the rows named: the two stand-ins read the letter, and the end is
   * recorded as `deskWriteWork` records it.
   */
  async function written(only: string, sources: { kind: string; key: string }[], stamp: string) {
    const db = adminClient();
    const claimed = await db.rpc("desk_write_claim_core", { p_limit: 1, p_only: [only] });
    expect(claimed.error, "the draft is taken").toBeNull();
    const taken = claimed.data?.[0];
    const letter = String(taken?.letter);
    const answer = deskWriteStandIn({ letter });
    expect(answer.can, "the stand-in can answer").toBe("yes");
    const harmful = deskWriteCheckStandIn({ letter }).harm === "yes";
    const recorded = await db.rpc("desk_write_record", {
      p_draft: String(taken?.id),
      p_claim: String(taken?.claim),
      p_stamp: stamp,
      ...(harmful
        ? { p_outcome: "handed", p_why: "harm" }
        : { p_outcome: "ready", p_text: answer.answer, p_sources: sources }),
    });
    expect(recorded.error, "the end is recorded").toBeNull();
    return { id: String(taken?.id), text: answer.answer, end: recorded.data };
  }

  const myCase = async (caller: RestCaller, id: string) =>
    msgPayload(await caller.rpc("my_case", { p_case: id }), "the person's request");

  async function draftOf(staff: RestCaller, id: string) {
    const read = msgPayload(await staff.rpc("admin_case", { p_case: id }), "the staff's request");
    return msgObject(read["draft"], "the draft");
  }

  async function listed(staff: RestCaller, args: object, id: string) {
    const page = msgPayload(await staff.rpc("admin_desk_drafts", { ...args }), "the drafts");
    return msgObjects(page["rows"], "the drafts' rows").find((row) => row["id"] === id);
  }

  async function refused(caller: RestCaller, door: string, args: object, code: string) {
    const call = await caller.rpc(door, { ...args });
    expect(call.data, `${door}: a refusal carries no answer`).toBeNull();
    expect(call.error, `${door}: refused ${code}`).toContain(code);
  }

  test("DWB-1 at the level draft a help letter gets a draft that staff see and send, and the person sees only the reply", async () => {
    const { code, staffer } = await deskMarket();
    const key = `e2e_desk_note_${msgNonce()}`;
    notes.push(key);
    doorAnswer(
      await staffer.staff.rpc("admin_desk_note_set", {
        p_key: key,
        p_text: "A scratch note for the writer.",
        p_countries: [code],
        p_on: true,
      }),
      "DWB-1: the note",
    );
    const { caller, id } = await helpRequest(code, `e2e-desk-write ${msgNonce()}`);
    await sorted(id);
    const draft = await written(id, [{ kind: "note", key }], stampOf());
    expect(draft.end, "DWB-1: ready, and sent to nobody").toBe("ready");

    const before = await myCase(caller, id);
    expect(msgObjects(before["letters"], "DWB-1: the letters"), "DWB-1: no answer").toHaveLength(1);
    expect(JSON.stringify(before), "DWB-1: never the draft").not.toContain(draft.text);

    expect(await draftOf(staffer.staff, id), "DWB-1: the draft and its sources").toMatchObject({
      id: draft.id,
      state: "ready",
      text: draft.text,
      sources: [{ kind: "note", key }],
    });
    doorAnswer(
      await staffer.staff.rpc("admin_case_reply", {
        p_case: id,
        p_text: draft.text,
        p_client: randomUUID(),
      }),
      "DWB-1: the reply",
    );
    expect(
      msgObjects((await myCase(caller, id))["letters"], "DWB-1: the letters"),
      "DWB-1: the reply reaches the person",
    ).toMatchObject([{ author: "person" }, { author: "staff", text: draft.text }]);
    expect(
      await listed(staffer.staff, { p_trial: false }, draft.id),
      "DWB-1: the draft was sent as it stood",
    ).toMatchObject({ case: id, used: "sent" });
  });

  test("DWB-2 a harmful stand-in answer is handed to a person and never shown", async () => {
    const { code, staffer } = await deskMarket();
    const { caller, id } = await helpRequest(code, `e2e-desk-write e2e-desk-harm ${msgNonce()}`);
    await sorted(id);
    const draft = await written(id, [], stampOf());
    expect(draft.end, "DWB-2: handed over").toBe("handed");

    expect(await draftOf(staffer.staff, id), "DWB-2: no text is kept").toMatchObject({
      state: "handed",
      why: "harm",
      text: null,
    });
    const mine = await myCase(caller, id);
    expect(msgObjects(mine["letters"], "DWB-2: the letters"), "DWB-2: no answer").toHaveLength(1);
    expect(JSON.stringify(mine), "DWB-2: never the answer").not.toContain(draft.text);
  });

  test("DWB-3 alone is refused before the bar, and staff without support:answers are refused the writer's settings", async () => {
    const { code, staffer } = await deskMarket();
    await refused(
      staffer.staff,
      "admin_desk_writer_set",
      { p_country: code, p_level: "alone" },
      "barNotMet",
    );

    const other = await scratchStaffer(reap.roles, DESK);
    const key = `e2e_desk_note_${msgNonce()}`;
    notes.push(key);
    for (const [door, args] of [
      ["admin_desk_writer", {}],
      ["admin_desk_writer_set", { p_country: code, p_level: "off" }],
      ["admin_desk_notes", {}],
      ["admin_desk_note_set", { p_key: key, p_text: "No.", p_countries: [code], p_on: true }],
      ["admin_desk_note_delete", { p_key: key }],
      [
        "admin_desk_trials_add",
        { p_questions: [{ question: "A trial?", language: "en", country: code }] },
      ],
      ["admin_desk_proposals", {}],
      ["admin_desk_proposal_close", { p_proposal: randomUUID(), p_outcome: "dropped" }],
    ] as const)
      await refused(other.staff, door, args, "permissionDenied");

    const trials = await adminClient()
      .from("desk_drafts")
      .select("id", { count: "exact", head: true })
      .eq("home_country_code", code);
    expect(trials.error, "DWB-3: reading the market's drafts").toBeNull();
    expect(trials.count, "DWB-3: no trial was added").toBe(0);
    const level = await adminClient()
      .from("desk_writer_levels")
      .select("level")
      .eq("country_code", code)
      .single();
    expect(level.error, "DWB-3: reading the market's level").toBeNull();
    expect(level.data?.level, "DWB-3: the level stays").toBe("draft");
    const made = await adminClient()
      .from("desk_notes")
      .select("key", { count: "exact", head: true })
      .eq("key", key);
    expect(made.error, "DWB-3: reading the note").toBeNull();
    expect(made.count, "DWB-3: no note was made").toBe(0);
  });

  test("DWB-4 a trial question is answered and marked, and no person's request is touched", async () => {
    const { code, staffer } = await deskMarket();
    doorAnswer(
      await staffer.staff.rpc("admin_desk_trials_add", {
        p_questions: [{ question: `e2e-desk-write ${msgNonce()}`, language: "en", country: code }],
      }),
      "DWB-4: the trial",
    );
    const db = adminClient();
    const added = await db
      .from("desk_drafts")
      .select("id")
      .eq("home_country_code", code)
      .is("case_id", null)
      .single();
    expect(added.error, "DWB-4: reading the trial").toBeNull();
    const draft = await written(String(added.data?.id), [], stampOf());
    expect(draft.end, "DWB-4: ready, and sent to nobody").toBe("ready");

    doorAnswer(
      await staffer.staff.rpc("admin_desk_draft_mark", {
        p_draft: draft.id,
        p_mark: "right",
        p_note: null,
      }),
      "DWB-4: the mark",
    );
    expect(
      await listed(staffer.staff, { p_trial: true, p_mark: "right" }, draft.id),
      "DWB-4: the marked trial",
    ).toMatchObject({ case: null, trial: true, text: draft.text, mark: "right" });
    const requests = await db
      .from("staff_cases")
      .select("id", { count: "exact", head: true })
      .eq("home_country_code", code);
    expect(requests.error, "DWB-4: reading the market's requests").toBeNull();
    expect(requests.count, "DWB-4: no person's request").toBe(0);
  });
});
