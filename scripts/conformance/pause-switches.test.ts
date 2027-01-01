import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { PAUSE_SWITCHES } from "../../src/features/admin-operations/pauses-service";
import { TREE_SCAN_MS, walkFiles } from "./kit";
import {
  claimProblems,
  configProblems,
  doorProblems,
  gateCodeProblems,
  GOVERNED,
  hookGrantProblems,
  hookProblems,
  lastSwitchNames,
  pauseFindings,
  screeningRefusalProblems,
  screeningWriters,
  storeProblems,
  switchNames,
} from "./pause-switches";

/**
 * Cursor bundle C2a, Part C — THE INCIDENT PAUSES. Every switch the table holds has its check in
 * every door the census named for it (or in the sign-up hook), the hook is closed to the browser
 * and on in the local backend. Each rule is proven on a planted bypass through the same functions.
 */

const GOOD_DOOR = [
  "BEGIN",
  "  PERFORM public.door_context('owner', NULL, NULL, 'post');",
  "  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;",
  "  RETURN 1;",
  "END",
].join("\n");

const GOOD_HOOK = [
  "BEGIN",
  "  IF (public.pause_state() ->> 'signups')::boolean THEN",
  "    RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupsPaused'));",
  "  END IF;",
  "  RETURN '{}'::jsonb;",
  "END",
].join("\n");

const GOOD_CONFIG = [
  "[auth.mfa]",
  "x = 1",
  "",
  "[auth.hook.before_user_created]",
  "enabled = true",
  'uri = "pg-functions://postgres/public/hook_before_user_created"',
  "",
  "[edge_runtime]",
  "enabled = false",
].join("\n");

const GOOD_GRANTS = [
  "REVOKE ALL ON FUNCTION public.hook_before_user_created(jsonb) FROM PUBLIC, anon, authenticated;",
  "GRANT EXECUTE ON FUNCTION public.hook_before_user_created(jsonb) TO supabase_auth_admin;",
].join("\n");

describe("the incident pauses (Cursor bundle C2a, Part C)", () => {
  it(
    "CF-PAUSE-1 the tree: every switch has its check, the hook is closed to the browser and on locally",
    () => {
      expect(pauseFindings(process.cwd())).toEqual([]);
      // The census is not blind: five switches, eight governed doors (C2b, Part G: edit_my_listing joins;
      // cursor-stage3-b1: the message store governs the messages switch through message_gate;
      // cursor-stage3-x1: the two question doors join it; cursor-stage3-x3: the channel posts' claim).
      expect(Object.values(GOVERNED).flat().sort()).toEqual([
        "channel_posts_claim",
        "edit_my_listing",
        "listing_question_answer",
        "listing_question_ask",
        "message_store",
        "publish_listing",
        "renew_listing",
        "reveal_listing_contact",
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-PAUSE-2 a governed door: its check after the gate refuses; none, the wrong switch or one before the gate is named", () => {
    expect(doorProblems("publish_listing", GOOD_DOOR, "posting")).toEqual([]);
    expect(
      doorProblems("publish_listing", GOOD_DOOR.replace(/^ {2}IF .*\n/m, ""), "posting"),
    ).toEqual(["publish_listing: does not refuse paused:posting"]);
    expect(doorProblems("publish_listing", GOOD_DOOR, "reveals")).toEqual([
      "publish_listing: does not refuse paused:reveals",
    ]);
    const before = GOOD_DOOR.split("\n");
    before.splice(1, 0, before.splice(2, 1)[0] ?? "");
    expect(doorProblems("publish_listing", before.join("\n"), "posting")).toEqual([
      "publish_listing: asks the posting switch before its gate",
    ]);
    expect(doorProblems("publish_listing", "BEGIN RETURN 1; END", "posting")).toEqual([
      "publish_listing: no door_context gate",
    ]);
  });

  it("CF-PAUSE-3 the hook's body: the sign-up switch first, 403 signupsPaused; the check moved down or another answer is named", () => {
    expect(hookProblems(GOOD_HOOK)).toEqual([]);
    expect(hookProblems(GOOD_HOOK.replace("signupsPaused", "somethingElse"))).toEqual([
      "hook_before_user_created: its paused answer is not 403 signupsPaused",
    ]);
    expect(hookProblems(`BEGIN\n  v := 1;\n${GOOD_HOOK.replace("BEGIN\n", "")}`)).toEqual([
      "hook_before_user_created: does not ask the signups switch first",
    ]);
  });

  it("CF-PAUSE-4 the hook's grants and the local config: a browser grant, a second grantee, a hook left off or unnamed is named", () => {
    expect(hookGrantProblems(GOOD_GRANTS)).toEqual([]);
    expect(
      hookGrantProblems(
        GOOD_GRANTS.replace("TO supabase_auth_admin", "TO supabase_auth_admin, anon"),
      ),
    ).toEqual([
      "the hook's last grant is to supabase_auth_admin, anon, not supabase_auth_admin alone",
    ]);
    expect(hookGrantProblems(GOOD_GRANTS.replace("PUBLIC, anon, authenticated", "PUBLIC"))).toEqual(
      ["the hook is not revoked from anon", "the hook is not revoked from authenticated"],
    );
    expect(configProblems(GOOD_CONFIG)).toEqual([]);
    expect(configProblems(GOOD_CONFIG.replace("enabled = true", "enabled = false"))).toEqual([
      "[auth.hook.before_user_created] is not enabled",
    ]);
    expect(configProblems(GOOD_CONFIG.replace("hook_before_user_created", "another"))).toEqual([
      "[auth.hook.before_user_created] does not name hook_before_user_created",
    ]);
    expect(configProblems("[auth.mfa]\nx = 1\n")).toEqual([
      "[auth.hook.before_user_created] is not enabled",
      "[auth.hook.before_user_created] does not name hook_before_user_created",
    ]);
  });

  it("CF-PAUSE-5 the table's CHECK is read from its creating file; a fourth switch nothing governs would be named", () => {
    const sql = readFileSync(
      "supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql",
      "utf8",
    );
    expect(switchNames(sql)).toEqual(["signups", "posting", "reveals"]);
    expect(
      switchNames(
        "CREATE TABLE public.pause_switches (\n  switch text NOT NULL PRIMARY KEY CHECK (switch IN ('signups', 'posting', 'reveals', 'planted')),\n  paused boolean\n);",
      ),
    ).toEqual(["signups", "posting", "reveals", "planted"]);
  });

  it("CF-PAUSE-12 a job's claim answers nothing first while its switch is on (cursor-stage3-x3)", () => {
    const paused =
      "  IF (public.pause_state() ->> 'channel_posts')::boolean THEN RETURN; END IF;\n";
    const work = "  UPDATE public.channel_posts p SET state = 'skipped';\n";
    const claim = (...parts: string[]) =>
      `#variable_conflict use_column\nBEGIN\n${parts.join("")}END`;
    expect(claimProblems("claim", claim(paused, work), "channel_posts")).toEqual([]);
    const said = ["claim: does not answer nothing first while channel_posts is paused"];
    expect(claimProblems("claim", claim(work, paused), "channel_posts")).toEqual(said);
    expect(claimProblems("claim", claim(work), "channel_posts")).toEqual(said);
    expect(claimProblems("claim", claim(`  --${paused}`, work), "channel_posts")).toEqual(said);
    expect(claimProblems("claim", claim(paused, work), "messages")).toHaveLength(1);
    // a name of two words is read from the CHECK whole
    expect(
      lastSwitchNames(
        "ALTER TABLE public.pause_switches ADD CONSTRAINT pause_switches_switch_check CHECK (switch IN ('signups', 'channel_posts'));",
        [],
      ),
    ).toEqual(["signups", "channel_posts"]);
  });

  it("CF-PAUSE-6 a body that writes 'screening' into a listing's status and asks no switch is named; a comparison is no writer", () => {
    const publish = [
      "BEGIN",
      "  PERFORM public.door_context('owner', NULL, NULL, 'post');",
      "  UPDATE public.listings SET status = 'screening', title = p_title WHERE id = p_id;",
      "END",
    ].join("\n");
    const edit =
      "BEGIN UPDATE public.listings l SET title = p_title, status = CASE WHEN v_review THEN 'screening' ELSE l.status END, clock = 1 WHERE l.id = p_id; END";
    const insert = "BEGIN INSERT INTO public.listings (id, status) VALUES (p_id, 'screening'); END";
    const reads = [
      "BEGIN IF v_row.status <> 'screening' THEN RETURN 1; END IF; END",
      "BEGIN UPDATE public.listings SET title = 'x' WHERE status = 'screening'; END",
      "BEGIN UPDATE public.other SET status = 'screening' WHERE id = p_id; END",
      "BEGIN UPDATE public.listings SET note = 'screening', status = p_status WHERE id = p_id; END",
    ];
    const bodies = new Map([
      ["publish_planted", publish],
      ["edit_planted", edit],
      ["insert_planted", insert],
      ...reads.map((body, at): [string, string] => [`reader_${String(at)}`, body]),
    ]);
    expect(screeningWriters(bodies)).toEqual(["edit_planted", "insert_planted", "publish_planted"]);
    // The tree's writers are the governed doors: the census finds publish and edit by what they write.
    expect(
      screeningWriters(
        new Map([
          ["publish_listing", publish],
          ["edit_my_listing", edit],
        ]),
      ),
    ).toEqual(["edit_my_listing", "publish_listing"]);
  });

  it("CF-PAUSE-7 a check after the body's first write is named; the plain form and the form conditioned on the review flag are not", () => {
    const door = (ask: string, write: string, extra = "") =>
      [
        "BEGIN",
        "  PERFORM public.door_context('owner', NULL, NULL, 'revise');",
        "  SELECT * INTO v_prev FROM public.listings WHERE id = p_id FOR UPDATE;",
        extra,
        ask,
        write,
        "END",
      ].join("\n");
    const plain =
      "  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;";
    const flagged =
      "  IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;";
    const write = "  UPDATE public.listings SET title = p_title WHERE id = p_id;";
    expect(doorProblems("edit_my_listing", door(plain, write), "posting")).toEqual([]);
    expect(doorProblems("edit_my_listing", door(flagged, write), "posting")).toEqual([]);
    // The check after the first write (an UPDATE, an INSERT, a DELETE or the legal certification).
    for (const first of [
      write,
      "  INSERT INTO public.listing_locations (listing_id) VALUES (p_id);",
      "  DELETE FROM public.listing_locations WHERE listing_id = p_id;",
      "  PERFORM public.legal_certify(v_uid, p_id, 'edit', p_certified, p_language);",
    ])
      expect(doorProblems("edit_my_listing", door(plain, "", first), "posting")).toEqual([
        "edit_my_listing: asks the posting switch after its first write",
      ]);
    // A condition that is not the body's own review flag is no check.
    expect(
      doorProblems(
        "edit_my_listing",
        door(flagged.replace("v_review AND ", "now() > 0 AND "), write),
        "posting",
      ),
    ).toEqual(["edit_my_listing: does not refuse paused:posting"]);
  });

  it("CF-PAUSE-7b the door's own returned refusal is a check; one naming another door, switch or code, or after the first write, is named (cursor-s5-c2, INC-1451)", () => {
    const door = (ask: string, write: string, extra = "") =>
      [
        "BEGIN",
        "  PERFORM public.door_context('owner', NULL, NULL, 'revise');",
        extra,
        ask,
        write,
        "END",
      ].join("\n");
    const returned = (name: string, code: string) =>
      `  IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN RETURN public.door_refused('${name}', 'revise', '${code}'); END IF;`;
    const write = "  UPDATE public.listings SET title = p_title WHERE id = p_id;";
    expect(
      doorProblems(
        "edit_my_listing",
        door(returned("edit_my_listing", "paused:posting"), write),
        "posting",
      ),
    ).toEqual([]);
    for (const [name, code] of [
      ["publish_listing", "paused:posting"],
      ["edit_my_listing", "paused:reveals"],
      ["edit_my_listing", "paused"],
    ] as const)
      expect(doorProblems("edit_my_listing", door(returned(name, code), write), "posting")).toEqual(
        ["edit_my_listing: does not refuse paused:posting"],
      );
    expect(
      doorProblems(
        "edit_my_listing",
        door(returned("edit_my_listing", "paused:posting"), "", write),
        "posting",
      ),
    ).toEqual(["edit_my_listing: asks the posting switch after its first write"]);
  });

  it("CF-PAUSE-8 a door_refused whose gate codes lack paused is named", () => {
    const refused = (codes: string) =>
      `BEGIN IF p_dial IS NOT NULL AND auth.uid() IS NOT NULL AND v_code NOT IN (${codes}) THEN PERFORM public.rate_gate(p_dial); END IF; END`;
    expect(gateCodeProblems(refused("'notSignedIn', 'rateLimited', 'paused'"))).toEqual([]);
    expect(gateCodeProblems(refused("'notSignedIn', 'rateLimited'"))).toEqual([
      "door_refused: its gate codes lack paused",
    ]);
    expect(gateCodeProblems("BEGIN RETURN 1; END")).toEqual([
      "door_refused: its gate codes are not read",
    ]);
  });

  it("CF-PAUSE-9 the state machine's move into screening without its staff refusal is named", () => {
    const core = (refusal: string) =>
      [
        "BEGIN",
        "  ELSIF p_new_status = 'screening' THEN",
        "    v_ok := v_row.status IN ('draft','active');",
        refusal,
        "  ELSIF p_new_status IN ('sold','expired') THEN",
        "    v_ok := true;",
        "END",
      ].join("\n");
    const staff = [
      "    IF v_ok AND NOT v_service THEN",
      "      IF NOT (v_reviewer OR v_enforcer) THEN",
      "        PERFORM public.door_refuse('reviewerOnly', v_row.status || '-screening');",
      "      END IF;",
      "      IF v_owner THEN",
      "        PERFORM public.door_refuse('ownListing');",
      "      END IF;",
      "    END IF;",
    ].join("\n");
    expect(screeningRefusalProblems(core(staff))).toEqual([]);
    const missing = "transition_listing_core: its move into screening holds no staff refusal";
    expect(screeningRefusalProblems(core(""))).toEqual([missing]);
    expect(
      screeningRefusalProblems(core(staff.replace("v_reviewer OR v_enforcer", "v_reviewer"))),
    ).toEqual([missing]);
    expect(screeningRefusalProblems(core(staff.replace("'-screening'", "'-other'")))).toEqual([
      missing,
    ]);
    expect(
      screeningRefusalProblems(core(staff.replace("IF v_owner THEN", "IF false THEN"))),
    ).toEqual([missing]);
  });

  it("CF-PAUSE-10 the table's CHECK is read after its last change; a switch a later file adds is a name, one nothing governs is named", () => {
    const created = ["signups", "posting", "reveals"];
    expect(lastSwitchNames("SELECT 1;", created)).toEqual(created);
    const later = (names: string) =>
      `ALTER TABLE public.pause_switches\n  DROP CONSTRAINT pause_switches_switch_check,\n  ADD CONSTRAINT pause_switches_switch_check CHECK (switch IN (${names}));`;
    expect(lastSwitchNames(later("'signups','posting','reveals','messages'"), created)).toEqual([
      "signups",
      "posting",
      "reveals",
      "messages",
    ]);
    // the last change wins: a still later file's CHECK replaces the first
    expect(
      lastSwitchNames(
        `${later("'signups','posting','reveals','messages'")}\n${later("'signups','planted'")}`,
        created,
      ),
    ).toEqual(["signups", "planted"]);
  });

  it(
    "CF-PAUSE-13 every switch the database allows has its row on Admin, System, and the page names no other (INC-1668)",
    () => {
      const sql = walkFiles(["supabase/migrations"], { ext: ["sql"] })
        .sort()
        .map((file) => readFileSync(file, "utf8"))
        .join("\n");
      expect([...PAUSE_SWITCHES].sort()).toEqual(lastSwitchNames(sql, switchNames(sql)).sort());
    },
    TREE_SCAN_MS,
  );

  describe("CF-PAUSE-11 the message store: every way in asks the gate and returns its refusal at once, before any write or dial", () => {
    const GATE_STEP = (id: string) =>
      [
        `  v_gate := public.message_gate(p_sender, ${id});`,
        "  IF v_gate IS NOT NULL THEN",
        "    RETURN jsonb_build_object('ok', false, 'code', v_gate);",
        "  END IF;",
      ].join("\n");
    const GOOD_STORE = [
      "BEGIN",
      "  IF p_conversation IS NOT NULL THEN",
      GATE_STEP("v_conv.listing_id"),
      "  ELSE",
      GATE_STEP("v_ad.id"),
      "  END IF;",
      "  v_dial := public.rate_gate_for(p_sender, 'message_send');",
      "  INSERT INTO public.messages (conversation_id) VALUES (v_conv.id);",
      "  RETURN jsonb_build_object('ok', true);",
      "END",
    ].join("\n");
    const GOOD_GATE = [
      "BEGIN",
      "  IF NOT coalesce(v_open, false) THEN",
      "    RETURN 'messagingClosed';",
      "  END IF;",
      "  IF (public.pause_state() ->> 'messages')::boolean THEN",
      "    RETURN 'paused';",
      "  END IF;",
      "  RETURN NULL;",
      "END",
    ].join("\n");

    it("the good store and gate are no finding", () => {
      expect(storeProblems("message_store", GOOD_STORE, GOOD_GATE)).toEqual([]);
    });

    it("a store that never asks the gate, a refusal not returned, or a gate call that is not the answer is named", () => {
      const unreturned =
        "message_store: not every call of message_gate returns its refusal at once";
      expect(
        storeProblems(
          "message_store",
          GOOD_STORE.replace(
            /^ {2}v_gate := .*v_ad\.id\);\n/m,
            "  PERFORM public.message_gate(p_sender, v_ad.id);\n",
          ),
          GOOD_GATE,
        ),
      ).toEqual([unreturned]);
      expect(
        storeProblems(
          "message_store",
          GOOD_STORE.replaceAll("'code', v_gate", "'code', 'paused'"),
          GOOD_GATE,
        ),
      ).toEqual([unreturned]);
      expect(
        storeProblems(
          "message_store",
          "BEGIN RETURN jsonb_build_object('ok', true); END",
          GOOD_GATE,
        ),
      ).toEqual([unreturned]);
    });

    it("the seller's side asked before the Away reply is no way in; another unreturned ask is named", () => {
      const away = GOOD_STORE.replace(
        "  RETURN jsonb_build_object('ok', true);",
        "  IF v_away AND public.message_gate(v_conv.seller_id, v_conv.listing_id, v_conv.id) IS NULL THEN\n  END IF;\n  RETURN jsonb_build_object('ok', true);",
      );
      expect(away).not.toEqual(GOOD_STORE);
      expect(storeProblems("message_store", away, GOOD_GATE)).toEqual([]);
      expect(
        storeProblems("message_store", away.replace("v_conv.seller_id,", "p_sender,"), GOOD_GATE),
      ).toEqual(["message_store: not every call of message_gate returns its refusal at once"]);
    });

    it("a write or a dial before the last gate answer is named (a planted bypass)", () => {
      const write = "  INSERT INTO public.conversations (id) VALUES (gen_random_uuid());";
      expect(
        storeProblems(
          "message_store",
          GOOD_STORE.replace("BEGIN\n", `BEGIN\n${write}\n`),
          GOOD_GATE,
        ),
      ).toEqual(["message_store: writes before its last message_gate answer"]);
      expect(
        storeProblems(
          "message_store",
          GOOD_STORE.replace(
            "BEGIN\n",
            "BEGIN\n  v_dial := public.rate_gate_for(p_sender, 'conversation_open');\n",
          ),
          GOOD_GATE,
        ),
      ).toEqual(["message_store: spends a dial before its last message_gate answer"]);
    });

    it("the store may answer the gate's refusal through message_gate_answer; another code is named", () => {
      const answered = GOOD_STORE.replaceAll(
        "RETURN jsonb_build_object('ok', false, 'code', v_gate)",
        "RETURN public.message_gate_answer(v_gate)",
      );
      expect(answered).not.toEqual(GOOD_STORE);
      expect(storeProblems("message_store", answered, GOOD_GATE)).toEqual([]);
      expect(
        storeProblems(
          "message_store",
          answered.replace("message_gate_answer(v_gate)", "message_gate_answer('paused')"),
          GOOD_GATE,
        ),
      ).toEqual(["message_store: not every call of message_gate returns its refusal at once"]);
    });

    it("a door on the shell raises the gate's refusal through message_gate_refuse; a write before it or another code is named", () => {
      const DOOR = [
        "BEGIN",
        "  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');",
        "  v_gate := public.message_gate(v_ctx.uid, p_listing, NULL);",
        "  IF v_gate IS NOT NULL THEN",
        "    PERFORM public.message_gate_refuse(v_gate);",
        "  END IF;",
        "  INSERT INTO public.listing_questions (listing_id) VALUES (p_listing);",
        "  RETURN jsonb_build_object('ok', true);",
        "END",
      ].join("\n");
      expect(storeProblems("listing_question_ask", DOOR, GOOD_GATE)).toEqual([]);
      expect(
        storeProblems(
          "listing_question_ask",
          DOOR.replace("BEGIN\n", "BEGIN\n  UPDATE public.listing_questions SET body = 'x';\n"),
          GOOD_GATE,
        ),
      ).toEqual(["listing_question_ask: writes before its last message_gate answer"]);
      expect(
        storeProblems(
          "listing_question_ask",
          DOOR.replace("message_gate_refuse(v_gate)", "message_gate_refuse('badValue')"),
          GOOD_GATE,
        ),
      ).toEqual([
        "listing_question_ask: not every call of message_gate returns its refusal at once",
      ]);
    });

    it("a gate that does not answer paused for the messages switch, or that writes, is named", () => {
      expect(storeProblems("message_store", GOOD_STORE, undefined)).toEqual([
        "message_gate: no declaration",
      ]);
      expect(
        storeProblems("message_store", GOOD_STORE, GOOD_GATE.replace("'messages'", "'posting'")),
      ).toEqual(["message_gate: does not answer paused:messages"]);
      expect(
        storeProblems("message_store", GOOD_STORE, GOOD_GATE.replace("'paused'", "NULL")),
      ).toEqual(["message_gate: does not answer paused:messages"]);
      expect(
        storeProblems(
          "message_store",
          GOOD_STORE,
          GOOD_GATE.replace("BEGIN\n", "BEGIN\n  UPDATE public.conversations SET next_seq = 1;\n"),
        ),
      ).toEqual(["message_gate: writes"]);
    });
  });
});
