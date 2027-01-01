import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { callableBy, catalogueOf, readCatalogue } from "../doors/catalogue";
import { GATE_CODES, readDoorWords } from "./door-words";
import { readAllowlist, TREE_SCAN_MS, typedProgram } from "./kit";
import {
  CALLERS_ALLOWLIST,
  callerFindings,
  judgedCallers,
  readCallerTree,
  uncalledNames,
} from "./messages-callers";
import {
  CODES_ALLOWLIST,
  codeFacts,
  codeFindings,
  isMessagingDoor,
  unwordedCodes,
  wordedCodes,
} from "./messages-codes";
import {
  clientReasons,
  doorReasons,
  EVENT_READS,
  eventDoorFindings,
  reasonFindings,
  serviceText,
} from "./messages-doors";
import {
  DECISION_WRITERS,
  LADDER_TABLES,
  LADDER_WRITER,
  ladderFindings,
  ladderWritesOf,
  REMOVER_FUNCTION,
  removerFindings,
  removerTriggerKinds,
  serverSources,
  standingTotalReaders,
  TOTAL_ALLOWLIST,
  totalFindings,
  VERDICT_REMOVER,
} from "./messages-ladder";
import {
  ERASE_FUNCTION,
  eraserFindings,
  AD_ONLY_FUNCTIONS,
  autoMarkFindings,
  builtKindsOf,
  insertsOf,
  KIND_FUNCTIONS,
  kindFindings,
  limitProblems,
  migrationFiles,
  PARTY_DOORS,
  partyFindings,
  readsMessages,
  readsMessageWords,
  READING_DOOR,
  ruleLimitOf,
  rulesText,
  setsMessageState,
  sqlLimitOf,
  STATE_WRITERS,
  stateFindings,
  storeFindings,
  STORE_FUNCTION,
  WORD_FUNCTIONS,
  writesOf,
} from "./messages-store";

/**
 * Stage 3 b1 — THE CONVERSATIONS STORE'S CENSUS (CF-MSG-1 to CF-MSG-4; CF-MSG-5 and CF-MSG-6 of the
 * b1 follow-ups; CF-MSG-7 to CF-MSG-10 of cursor stage 3 x1: the ladder's one writer, the messaging
 * doors' codes read before they are shown, the built kind's verdict remover, the reader of the
 * standing that names its track — their readers are messages-ladder.ts and messages-codes.ts;
 * CF-MSG-11 to CF-MSG-13 of x1b: a server-only function has a caller — messages-callers.ts, its
 * one dated exception in messages-callers-allowlist.txt; a notice's row has its reading door, and
 * the report sheet's reasons are the door's — messages-doors.ts).
 * Each rule is proven on the real tree (which must pass,
 * and must not pass vacuously) and on planted bypasses read by the same functions.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
/** The migrations' catalogue, read once for the file: every test reads it, none writes it (INC-1713). */
let catalogue: ReturnType<typeof readCatalogue> | undefined;
const realCatalogue = () => (catalogue ??= readCatalogue(ROOT));

const FILE = "supabase/migrations/20990101000000_planted.sql";

const HEAD = (name: string, args: string, extra = "") =>
  `CREATE FUNCTION public.${name}(${args})\nRETURNS jsonb LANGUAGE plpgsql ${extra}SECURITY DEFINER SET search_path TO 'public' AS $f$\n`;

/** A function of the planted tree: its header, body and the grants that follow. */
function fn(
  name: string,
  args: string,
  body: string,
  grants: "service" | "browser" | "public" | "anon" | "none",
  extra = "",
): string {
  const types = args
    .split(",")
    .map((arg) => arg.trim().split(/\s+/)[1] ?? "")
    .join(", ");
  const target = `public.${name}(${types})`;
  const tail =
    grants === "service"
      ? `REVOKE ALL ON FUNCTION ${target} FROM PUBLIC, anon, authenticated;\nGRANT EXECUTE ON FUNCTION ${target} TO service_role;\n`
      : grants === "browser"
        ? `REVOKE ALL ON FUNCTION ${target} FROM PUBLIC, anon;\nGRANT EXECUTE ON FUNCTION ${target} TO authenticated, service_role;\n`
        : grants === "public"
          ? `GRANT EXECUTE ON FUNCTION ${target} TO PUBLIC;\n`
          : grants === "anon"
            ? `GRANT EXECUTE ON FUNCTION ${target} TO anon;\n`
            : "";
  return `${HEAD(name, args, extra)}BEGIN\n${body}\nEND\n$f$;\n${tail}`;
}

const STORE = fn(
  STORE_FUNCTION,
  "p_sender uuid, p_body text",
  [
    "  INSERT INTO public.conversations (listing_id) VALUES (NULL);",
    "  INSERT INTO public.messages (body) VALUES (p_body);",
    "  UPDATE public.conversations SET last_message_at = now();",
    "  RETURN '{}'::jsonb;",
  ].join("\n"),
  "service",
);

const READER_BODY = (filter: string) =>
  [
    "  RETURN (SELECT jsonb_agg(m.body) FROM public.messages m",
    `    JOIN public.conversation_parties p ON p.conversation_id = m.conversation_id AND ${filter}`,
    "   WHERE m.conversation_id = p_conversation);",
  ].join("\n");

const GOOD_READER = fn(
  "conversation_messages",
  "p_conversation uuid",
  READER_BODY("p.user_id = v_uid"),
  "browser",
);

const OWNER_DOOR = fn(
  "conversation_seen",
  "p_conversation uuid",
  "  UPDATE public.conversation_parties SET last_seen_seq = 1 WHERE user_id = v_uid;\n  RETURN '{}'::jsonb;",
  "browser",
);

const planted = (...sql: string[]) =>
  catalogueOf([{ file: FILE, sql: [STORE, GOOD_READER, OWNER_DOOR, ...sql].join("\n") }]);

/** The findings' words over the planted tree, sorted (the census's own order is by place). */
const what = (sql: string[]) =>
  storeFindings(planted(...sql))
    .map((finding) => finding.what)
    .sort();

describe("the conversations store's census (cursor-stage3-b1)", () => {
  it(
    "CF-MSG-1 only message_store inserts into messages and conversations",
    () => {
      const real = realCatalogue();
      const store = real.functions.get(
        [...real.functions.keys()].find((key) => key.startsWith(`${STORE_FUNCTION}(`)) ?? "",
      );
      // not vacuous: the store is there and does insert into both
      expect(store?.name).toBe(STORE_FUNCTION);
      expect(insertsOf(store?.body ?? "").sort()).toEqual(["conversations", "messages"]);
      expect(storeFindings(real)).toEqual([]);

      // the planted tree with only the store, a reader and an owner door passes
      expect(what([])).toEqual([]);
      // planted bypasses: another function inserts, in each way a statement can name the table
      expect(
        what([
          fn(
            "message_draft",
            "p_body text",
            "  INSERT INTO messages (body) VALUES (p_body);",
            "service",
          ),
          fn(
            "conversation_make",
            "p_listing uuid",
            '  INSERT INTO public."conversations" (listing_id) VALUES (p_listing);',
            "service",
          ),
          fn(
            "message_copy",
            "p_body text",
            "  insert\n  into public.messages (body) values (p_body);",
            "none",
          ),
        ]),
      ).toEqual([
        "conversation_make inserts into conversations; only message_store may",
        "message_copy inserts into messages; only message_store may",
        "message_draft inserts into messages; only message_store may",
      ]);
      // a table that merely begins with the name is not the table
      expect(insertsOf("INSERT INTO public.messages_old (a) VALUES (1)")).toEqual([]);
      expect(insertsOf("INSERT INTO public.conversation_parties (a) VALUES (1)")).toEqual([]);
      // an update of the table is not an insert (CF-MSG-2 judges it)
      expect(insertsOf("UPDATE public.messages SET state = 'delivered'")).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-17 only conversations_erase_core deletes from messages and conversations",
    () => {
      const real = realCatalogue();
      const eraser = [...real.functions.values()].find((entry) => entry.name === ERASE_FUNCTION);
      // not vacuous: the eraser is there, deletes, and no browser role runs it
      expect(writesOf(eraser?.body ?? "")).toContain("conversations");
      expect(eraser && callableBy(eraser, "authenticated")).toBe(false);
      expect(eraserFindings(real)).toEqual([]);

      // planted: a second eraser is named; the eraser itself, an update and a commented delete are not
      const DELETE = "  DELETE FROM public.conversations c WHERE c.id = p_id;";
      expect(
        eraserFindings(
          planted(
            fn("conversations_tidy", "p_id uuid", DELETE, "service"),
            fn("messages_tidy", "p_id uuid", "  delete from messages where id = p_id;", "none"),
            fn(ERASE_FUNCTION, "p_id uuid", DELETE, "service"),
            fn("conversation_note", "p_id uuid", `  --${DELETE}\n  RETURN NULL;`, "service"),
          ),
        ).map((finding) => finding.what),
      ).toEqual([
        "conversations_tidy deletes from conversations; only conversations_erase_core may",
        "messages_tidy deletes from messages; only conversations_erase_core may",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-2 no function that writes either table is executable by a browser role",
    () => {
      const real = realCatalogue();
      const writers = [...real.functions.values()].filter(
        (entry) => writesOf(entry.body).length > 0,
      );
      // not vacuous: the writers exist; the store is among them and no browser role runs any
      expect(writers.map((entry) => entry.name)).toContain(STORE_FUNCTION);
      for (const writer of writers) {
        expect(callableBy(writer, "anon"), writer.name).toBe(false);
        expect(callableBy(writer, "authenticated"), writer.name).toBe(false);
      }
      expect(storeFindings(real)).toEqual([]);

      // planted bypasses: granted to authenticated, to PUBLIC and to anon
      expect(
        what([
          fn(
            "message_edit",
            "p_body text",
            "  UPDATE public.messages SET body = p_body;",
            "browser",
          ),
          fn(
            "conversation_drop",
            "p_id uuid",
            "  DELETE FROM public.conversations WHERE id = p_id;",
            "public",
          ),
          fn(
            "message_hide",
            "p_id uuid",
            "  UPDATE public.messages m SET state = 'hidden' WHERE m.id = p_id;",
            "anon",
          ),
        ]),
      ).toEqual([
        "conversation_drop writes conversations and a browser role can execute it",
        "message_edit writes messages and a browser role can execute it",
        "message_hide writes messages and a browser role can execute it",
      ]);
      // the same writes closed to the browser pass (the judge's later task is one of them)
      expect(
        what([
          fn(
            "message_judge",
            "p_id uuid",
            "  UPDATE public.messages SET state = 'delivered';",
            "service",
          ),
        ]),
      ).toEqual([]);
      // the statement forms
      expect(writesOf("UPDATE ONLY public.conversations c SET next_seq = 2")).toEqual([
        "conversations",
      ]);
      expect(writesOf("DELETE FROM ONLY public.messages WHERE true")).toEqual(["messages"]);
      expect(writesOf("UPDATE public.conversation_parties SET archived_at = now()")).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-3 a function a browser role runs that reads messages filters by the caller's party row",
    () => {
      const real = realCatalogue();
      const readers = [...real.functions.values()]
        .filter(
          (entry) =>
            (callableBy(entry, "anon") || callableBy(entry, "authenticated")) &&
            readsMessages(entry.body),
        )
        .map((entry) => entry.name)
        .sort();
      // not vacuous: the two read doors, the report door, the strike's appeal door (cursor-stage3-x1) and
      // the panels' unread counts (cursor-stage3-x1b) read messages, the shop's two readers for its people,
      // and the staff's (cursor-stage3-x2: a message's place, state and counts, CF-MSG-14 below); the tree passes
      expect(readers).toEqual([
        "admin_ai_decision_review",
        "admin_conversation_open",
        "admin_conversations",
        "admin_decide_appeal",
        "admin_decide_waiting",
        "admin_message_decision_reverse",
        "admin_message_decisions",
        "admin_screening_exceptions",
        "admin_standing_case",
        "admin_standing_cases",
        "admin_standing_decide",
        "appeal_strike",
        "conversation_messages",
        "conversation_report",
        "my_conversations",
        "my_shops",
        "my_unseen",
        "shop_conversations",
      ]);
      expect(storeFindings(real)).toEqual([]);

      // the accepted forms of the caller's id
      for (const filter of [
        "p.user_id = v_uid",
        "p.user_id = v_ctx.uid",
        "p.user_id = auth.uid()",
      ]) {
        expect(
          what([fn("other_reader", "p_conversation uuid", READER_BODY(filter), "browser")]),
          filter,
        ).toEqual([]);
      }
      // planted bypasses: no filter at all, a party table with no caller filter, an id the caller
      // passes in, and a filter on another column
      expect(
        what([
          fn(
            "read_all",
            "p_conversation uuid",
            "  RETURN (SELECT jsonb_agg(body) FROM public.messages WHERE conversation_id = p_conversation);",
            "browser",
          ),
          fn("read_party_unfiltered", "p_conversation uuid", READER_BODY("true"), "browser"),
          fn(
            "read_as_param",
            "p_conversation uuid, p_user uuid",
            READER_BODY("p.user_id = p_user"),
            "browser",
          ),
          fn(
            "read_other_column",
            "p_conversation uuid",
            READER_BODY("p.role = 'buyer'"),
            "browser",
          ),
          fn(
            "read_by_join",
            "p_conversation uuid",
            "  RETURN (SELECT jsonb_agg(m.body) FROM public.conversations c JOIN public.messages m ON m.conversation_id = c.id);",
            "public",
          ),
        ]),
      ).toEqual([
        "read_all reads messages for a browser role without filtering by the caller's party row",
        "read_as_param reads messages for a browser role without filtering by the caller's party row",
        "read_by_join reads messages for a browser role without filtering by the caller's party row",
        "read_other_column reads messages for a browser role without filtering by the caller's party row",
        "read_party_unfiltered reads messages for a browser role without filtering by the caller's party row",
      ]);
      // a service-only function may read messages whole (the judge and the sweep will)
      expect(
        what([
          fn(
            "message_sweep",
            "p_limit integer",
            "  RETURN (SELECT jsonb_agg(body) FROM public.messages);",
            "service",
          ),
        ]),
      ).toEqual([]);
      expect(readsMessages("SELECT 1 FROM public.messages_old")).toBe(false);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-4 the working limit is one number, in the database and in the rules module",
    () => {
      const real = realCatalogue();
      const sql = sqlLimitOf(real);
      const rules = ruleLimitOf(rulesText(ROOT));
      expect(sql).toBeGreaterThan(0);
      expect(limitProblems(sql, rules)).toEqual([]);

      // planted bypasses: the two differ; either is not a bare number
      expect(limitProblems(1000, 1200)).toEqual([
        "message_body_limit() answers 1000 and MESSAGE_BODY_LIMIT is 1200",
      ]);
      expect(limitProblems(undefined, 1000)).toEqual([
        "message_body_limit() is not a bare SELECT of one number",
      ]);
      expect(limitProblems(1000, undefined)).toEqual([
        "MESSAGE_BODY_LIMIT is not a literal number in rules.ts",
      ]);
      const limitOf = (body: string) =>
        sqlLimitOf(
          catalogueOf([
            {
              file: FILE,
              sql: `CREATE FUNCTION public.message_body_limit()\nRETURNS integer LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path = public AS $limit$\n${body}\n$limit$;\n`,
            },
          ]),
        );
      expect(limitOf("  SELECT 1500\n")).toBe(1500);
      expect(limitOf("  SELECT 1500 + length('x')\n")).toBeUndefined();
      expect(ruleLimitOf("export const MESSAGE_BODY_LIMIT = 800;")).toBe(800);
      expect(
        ruleLimitOf("export const MESSAGE_BODY_LIMIT = limitFromElsewhere();"),
      ).toBeUndefined();
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-5 only screening_apply, message_fallback and the store's named rule set a message's state",
    () => {
      const real = realCatalogue();
      const writers = [...real.functions.values()]
        .filter((entry) => setsMessageState(entry.body))
        .map((entry) => entry.name)
        .sort();
      // not vacuous: the three writers exist and are the only ones; the tree passes
      expect(writers).toEqual([...STATE_WRITERS].sort());
      expect(stateFindings(real)).toEqual([]);

      const stateWhat = (sql: string[]) => stateFindings(planted(...sql)).map((f) => f.what);
      // the store, the readers and an owner door name no state, so the planted base passes
      expect(stateWhat([])).toEqual([]);
      // planted bypasses: an update that assigns the state in each position of the SET list, an
      // insert that names the column, and a table alias
      expect(
        stateWhat([
          fn(
            "message_deliver",
            "p_id uuid",
            "  UPDATE public.messages SET state = 'delivered' WHERE id = p_id;",
            "service",
          ),
          fn(
            "message_hide_late",
            "p_id uuid",
            "  UPDATE public.messages AS m\n     SET delivered_at = now(),\n         state = 'hidden'\n   WHERE m.id = p_id;",
            "service",
          ),
          fn(
            "message_make",
            "p_body text",
            "  INSERT INTO public.messages (conversation_id, state, body) VALUES (NULL, 'delivered', p_body);",
            "none",
          ),
          fn(
            "message_flip",
            "p_id uuid",
            "  UPDATE messages SET judged_at = coalesce(judged_at, now()), state = v_target WHERE id = p_id;",
            "service",
          ),
        ]).sort(),
      ).toEqual([
        "message_deliver sets a message's state; only message_fallback, message_store and screening_apply may",
        "message_flip sets a message's state; only message_fallback, message_store and screening_apply may",
        "message_hide_late sets a message's state; only message_fallback, message_store and screening_apply may",
        "message_make sets a message's state; only message_fallback, message_store and screening_apply may",
      ]);
      // the two writers, and writes that are not the state, pass
      expect(
        stateWhat([
          fn(
            "screening_apply",
            "p_job uuid",
            "  UPDATE public.messages m SET state = v_target, judged_at = now() WHERE m.id = p_job;",
            "service",
          ),
          fn(
            "message_fallback",
            "p_message uuid",
            "  UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE id = p_message;",
            "service",
          ),
          fn(
            "message_note",
            "p_id uuid",
            "  UPDATE public.messages SET hidden_code = 'x', judged_at = now() WHERE state = 'pending' AND id = p_id;",
            "service",
          ),
        ]),
      ).toEqual([]);
      // the statement forms
      expect(setsMessageState("UPDATE public.messages SET state=v WHERE id = 1")).toBe(true);
      expect(
        setsMessageState("UPDATE public.messages SET body = 'a' WHERE state = 'pending'"),
      ).toBe(false);
      expect(setsMessageState("UPDATE public.conversations SET state = 'open'")).toBe(false);
      expect(setsMessageState("INSERT INTO public.messages (body, seq) VALUES ('a', 1)")).toBe(
        false,
      );
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-6 while the message kind is built, every kind-switched screening function answers it",
    () => {
      const real = realCatalogue();
      // not vacuous: the kind is built by the tree's migrations, every listed function is declared,
      // and the tree passes
      expect(builtKindsOf(migrationFiles(ROOT))).toContain("message");
      for (const name of KIND_FUNCTIONS)
        expect(
          [...real.functions.values()].some((entry) => entry.name === name),
          name,
        ).toBe(true);
      expect(kindFindings(real, true)).toEqual([]);

      /** A planted tree: each listed function answers both kinds, but for what the case overrides. */
      const KIND_BODY =
        "  IF v_kind = 'listing' THEN\n    RETURN 1;\n  ELSIF v_kind = 'message' THEN\n    RETURN 2;\n  END IF;\n  RETURN 0;";
      const tree = (over: Record<string, string> = {}, extra: string[] = []) =>
        catalogueOf([
          {
            file: FILE,
            sql: [
              ...KIND_FUNCTIONS.filter((name) => over[name] !== "").map((name) =>
                fn(name, "p_item uuid", over[name] ?? KIND_BODY, "service"),
              ),
              ...extra,
            ].join("\n"),
          },
        ]);
      const kindWhat = (catalogue: ReturnType<typeof tree>, built = true) =>
        kindFindings(catalogue, built).map((finding) => finding.what);
      expect(kindWhat(tree())).toEqual([]);
      // planted bypasses: a function that answers only the listing kind; one the tree lacks; a new
      // kind-switched function nobody listed; each accepted form of naming the kind
      expect(
        kindWhat(
          tree({ screening_material: "  IF v_kind = 'listing' THEN\n    RETURN 1;\n  END IF;" }),
        ),
      ).toEqual([
        "screening_material switches on the item's kind and its last declaration does not answer 'message'",
      ]);
      expect(kindWhat(tree({ screening_gate: "" }))).toEqual(["screening_gate is not declared"]);
      expect(
        kindWhat(
          tree({}, [
            fn(
              "screening_fresh",
              "p_item uuid",
              "  IF v_kind = 'listing' THEN RETURN 1; END IF;",
              "service",
            ),
          ]),
        ),
      ).toEqual([
        "screening_fresh names the 'listing' kind and not 'message' (a kind-switched function answers both; an ad-only one is named in AD_ONLY_FUNCTIONS)",
      ]);
      for (const form of [
        "  RETURN CASE v_kind WHEN 'listing' THEN 1 WHEN 'message' THEN 2 END;",
        "  IF v_kind IN ('listing', 'message') THEN RETURN 1; END IF;",
        "  IF v_kind = ANY (ARRAY['listing', 'message']) THEN RETURN 1; END IF;",
        "  IF 'message' = v_kind THEN RETURN 1; END IF;",
      ])
        expect(kindWhat(tree({ screening_claim: form })), form).toEqual([]);
      // 'message' only in a refusal's text is not a branch
      expect(
        kindWhat(
          tree({
            screening_claim:
              "  IF v_kind = 'listing' THEN RETURN 1; END IF;\n  PERFORM door_refuse('badValue', 'message');",
          }),
        ),
      ).toHaveLength(1);
      // the ad-only functions need no message branch; another screening function with no kind does not either
      const adOnly = AD_ONLY_FUNCTIONS.map((name) =>
        fn(name, "p_item uuid", "  RETURN v_kind = 'listing';", "service"),
      );
      expect(kindWhat(tree({}, adOnly))).toEqual([]);
      expect(
        kindWhat(tree({}, [fn("screening_kindless", "p_item uuid", "  RETURN 1;", "service")])),
      ).toEqual([]);
      // a kind not built need not be answered
      expect(kindWhat(tree({ screening_material: "  RETURN 1;" }), false)).toEqual([]);

      // which kinds are built: the last statement of the files in name order
      const files = (...sql: string[]) => sql.map((text, i) => ({ name: `f${i}.sql`, sql: text }));
      const build = (value: string, kind = "message") =>
        `UPDATE public.screening_kinds SET built = ${value} WHERE kind = '${kind}';`;
      expect(builtKindsOf(files(build("true")))).toEqual(["message"]);
      expect(builtKindsOf(files(build("true"), build("false")))).toEqual([]);
      expect(builtKindsOf(files(build("false"), build("true"), build("true", "review")))).toEqual([
        "message",
        "review",
      ]);
      expect(builtKindsOf(files("SELECT 1;"))).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-14 no staff door reads a message's words but the reading door, and no word is read by a service function's name",
    () => {
      const real = realCatalogue();
      // not vacuous: the reading door is declared for signed-in people, reads the words, and the tree passes
      const door = [...real.functions.values()].find((entry) => entry.name === READING_DOOR);
      expect(door !== undefined && callableBy(door, "authenticated")).toBe(true);
      expect(readsMessageWords(door?.body ?? "")).toBe(true);
      const names = new Set([...real.functions.values()].map((entry) => entry.name));
      for (const name of WORD_FUNCTIONS) expect(names.has(name), name).toBe(true);
      expect(storeFindings(real)).toEqual([]);

      const gate =
        "  v_ctx := public.door_context('staff-reader', 'conversations', 'view', NULL, NULL, 'filter');\n";
      const staff = (name: string, statement: string) =>
        what([fn(name, "p_id uuid", gate + statement, "browser")]);
      // planted bypasses: every way a staff door could answer the words
      for (const statement of [
        "  RETURN (SELECT jsonb_agg(m.body) FROM public.messages m);",
        "  RETURN (SELECT jsonb_agg(body) FROM public.messages WHERE id = p_id);",
        "  RETURN (SELECT jsonb_agg(to_jsonb(m)) FROM public.conversations c JOIN public.messages m ON m.conversation_id = c.id);",
        "  RETURN (SELECT i.words FROM public.age_item('message', p_id) i);",
        "  RETURN (SELECT jsonb_agg(m.body) FROM (SELECT x.* FROM public.messages x WHERE x.id = p_id) m);",
      ])
        expect(staff("admin_peek", statement), statement).toEqual([
          "admin_peek reads a message's words for a staff member; only admin_conversation_open may",
        ]);
      expect(
        readsMessageWords(
          "DECLARE v_msg public.messages%ROWTYPE; BEGIN SELECT * INTO v_msg FROM public.messages x; RETURN v_msg.body; END",
        ),
      ).toBe(true);
      // the place, the state and the counts of a message pass, and so does the reading door itself
      expect(
        staff("admin_places", "  RETURN (SELECT jsonb_agg(m.seq) FROM public.messages m);"),
      ).toEqual([]);
      expect(
        staff(READING_DOOR, "  RETURN (SELECT jsonb_agg(m.body) FROM public.messages m);"),
      ).toEqual([]);
      // a staff gate only named in a comment is no gate
      expect(
        what([
          fn(
            "read_masked",
            "p_id uuid",
            "  -- door_context('staff', 'x', 'view')\n  RETURN (SELECT jsonb_agg(m.seq) FROM public.messages m);",
            "browser",
          ),
        ]),
      ).toEqual([
        "read_masked reads messages for a browser role without filtering by the caller's party row",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-15 every conversation door asks the party function, never a comparison with the seller of its own",
    () => {
      const real = realCatalogue();
      const names = new Set([...real.functions.values()].map((entry) => entry.name));
      for (const name of PARTY_DOORS) expect(names.has(name), name).toBe(true);
      expect(partyFindings(real)).toEqual([]);

      const judged = (body: string) =>
        partyFindings(planted(fn("conversation_probe", "p_conversation uuid", body, "browser")))
          .map((hit) => hit.what)
          .filter((line) => line.startsWith("conversation_probe"));
      expect(
        judged(
          "  RETURN (SELECT 1 FROM public.conversations c WHERE c.id = p_conversation AND c.seller_id = v_ctx.uid);",
        ),
      ).toEqual([
        "conversation_probe takes a conversation and asks no party function",
        "conversation_probe compares the caller with the seller itself",
      ]);
      expect(
        judged(
          "  IF public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN RETURN NULL; END IF;\n  RETURN '{}';",
        ),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-16 a message of kind auto moves no seen or archive mark",
    () => {
      const real = realCatalogue();
      const store = [...real.functions.values()].find((entry) => entry.name === STORE_FUNCTION);
      expect(store?.body).toContain("last_seen_seq = v_seq");
      expect(autoMarkFindings(real)).toEqual([]);

      const judged = (body: string) =>
        autoMarkFindings(
          catalogueOf([{ file: FILE, sql: fn(STORE_FUNCTION, "p_kind text", body, "service") }]),
        ).map((hit) => hit.what);
      const move =
        "  UPDATE public.conversation_parties SET last_seen_seq = 1, archived_at = NULL WHERE user_id = p_sender;";
      // the old update, moved whatever the kind
      expect(judged(`${move}\n  RETURN '{}';`)).toEqual([
        "message_store moves a seen or archive mark for an automatic message",
      ]);
      expect(
        judged(`  IF p_kind <> 'auto' THEN\n  NULL;\n  END IF;\n${move}\n  RETURN '{}';`),
      ).toEqual(["message_store moves a seen or archive mark for an automatic message"]);
      expect(judged(`  IF p_kind <> 'auto' THEN\n${move}\n  END IF;\n  RETURN '{}';`)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-7 only standing_apply writes the strike and limit tables",
    () => {
      const real = realCatalogue();
      // not vacuous: the writer is declared and writes both tables, and the tree passes
      const writer = [...real.functions.values()].find((entry) => entry.name === LADDER_WRITER);
      expect(writer).toBeDefined();
      expect(ladderWritesOf(writer?.body ?? "", LADDER_TABLES)).toEqual([...LADDER_TABLES].sort());
      expect(ladderFindings(real)).toEqual([]);

      const planted = (...sql: string[]) => catalogueOf([{ file: FILE, sql: sql.join("\n") }]);
      const what = (...sql: string[]) => ladderFindings(planted(...sql)).map((hit) => hit.what);
      const body = (statement: string, name = "ladder_probe") =>
        fn(name, "p_person uuid", statement, "service");
      // planted bypasses: every write form, on either table, qualified or not, aliased, in a CTE
      for (const [statement, table] of [
        [
          "  INSERT INTO public.standing_strikes (person_id) VALUES (p_person);",
          "standing_strikes",
        ],
        [
          "  UPDATE public.standing_limits l SET ends_at = now() WHERE l.person_id = p_person;",
          "standing_limits",
        ],
        ["  UPDATE standing_strikes SET overturned_at = now();", "standing_strikes"],
        ["  DELETE FROM public.standing_limits WHERE true;", "standing_limits"],
        [
          "  WITH gone AS (DELETE FROM public.standing_strikes RETURNING 1) SELECT 1;",
          "standing_strikes",
        ],
        [
          "  MERGE INTO public.standing_strikes s USING x ON true WHEN MATCHED THEN DELETE;",
          "standing_strikes",
        ],
        ["  TRUNCATE TABLE public.standing_limits;", "standing_limits"],
        ['  INSERT INTO "standing_strikes" DEFAULT VALUES;', "standing_strikes"],
      ] as const)
        expect(what(body(statement)), statement).toEqual([
          `ladder_probe writes ${table}; only ${LADDER_WRITER} may`,
        ]);
      // a person's own decision has two named writers, and only while no browser role can run them
      for (const name of DECISION_WRITERS) {
        const write = "  UPDATE public.standing_limits SET ended_at = NULL;";
        expect([...real.functions.values()].some((entry) => entry.name === name)).toBe(true);
        expect(what(fn(name, "p_person uuid", write, "service"))).toEqual([]);
        expect(what(fn(name, "p_person uuid", write, "browser"))).toEqual([
          `${name} writes standing_limits; only ${LADDER_WRITER} may`,
        ]);
      }
      // both tables in one body are both named
      expect(
        what(
          body(
            "  INSERT INTO public.standing_strikes (person_id) VALUES (p_person);\n  DELETE FROM public.standing_limits;",
          ),
        ),
      ).toEqual([
        "ladder_probe writes standing_limits and standing_strikes; only standing_apply may",
      ]);
      // reads, a table with the name as a prefix, a comment and the writer itself pass
      expect(
        what(
          body(
            "  RETURN (SELECT count(*) FROM public.standing_strikes s JOIN public.standing_limits l ON true);",
          ),
          body("  INSERT INTO public.standing_strikes_log (a) VALUES (1);", "ladder_log"),
          body("  -- UPDATE public.standing_strikes SET x = 1\n  RETURN 1;", "ladder_note"),
          fn(
            LADDER_WRITER,
            "p_person uuid",
            "  INSERT INTO public.standing_strikes (person_id) VALUES (p_person);\n  UPDATE public.standing_limits SET ends_at = now();",
            "service",
          ),
        ),
      ).toEqual([]);
      // only the last declaration counts: a write a later declaration drops is gone
      expect(
        ladderFindings(
          catalogueOf([
            {
              file: "supabase/migrations/20990101000000_a.sql",
              sql: body("  DELETE FROM public.standing_strikes;"),
            },
            {
              file: "supabase/migrations/20990101000001_b.sql",
              sql: body("  RETURN 1;"),
            },
          ]),
        ),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-9 every built kind but the ad's has its verdict remover",
    () => {
      const real = realCatalogue();
      const files = migrationFiles(ROOT);
      const built = builtKindsOf(files);
      // not vacuous: the tree builds the message and the question kinds, both have their trigger,
      // and the tree passes
      expect(built).toEqual(expect.arrayContaining(["message", "question"]));
      expect(removerTriggerKinds(files)).toEqual(expect.arrayContaining(["message", "question"]));
      expect(removerFindings(real, files, built)).toEqual([]);

      const branch = (kind: string, table: string) =>
        `(OLD.item_kind = '${kind}' AND NOT EXISTS (SELECT 1 FROM public.${table} t WHERE t.id = OLD.item_id))`;
      const final = (...branches: string[]) =>
        catalogueOf([
          {
            file: FILE,
            sql: fn(
              REMOVER_FUNCTION,
              "",
              `  IF TG_OP = 'DELETE' AND OLD.listing_id IS NULL AND (${branches.join(" OR ") || "false"}) THEN RETURN OLD; END IF;\n  RAISE EXCEPTION 'verdictIsFinal';`,
              "service",
            ),
          },
        ]);
      const trigger = (kind: string, table = "messages", each = "STATEMENT") =>
        `CREATE TRIGGER ${table}_gone AFTER DELETE ON public.${table}\n  REFERENCING OLD TABLE AS gone\n  FOR EACH ${each} EXECUTE FUNCTION public.${VERDICT_REMOVER}('${kind}');`;
      const sql = (...text: string[]) => text.map((one, i) => ({ name: `f${i}.sql`, sql: one }));
      const whole = final(branch("message", "messages"), branch("review", "reviews"));
      const both = sql(trigger("message"), trigger("review", "reviews"));
      const what = (
        catalogue: ReturnType<typeof final>,
        text: ReturnType<typeof sql>,
        kinds: string[],
      ) => removerFindings(catalogue, text, kinds).map((hit) => hit.what);
      // the planted kind 'review' is built: with both removers it passes, and the ad's kind needs none
      expect(what(whole, both, ["listing", "message", "review"])).toEqual([]);
      expect(what(final(), sql(), ["listing"])).toEqual([]);
      // a built kind with no branch in the final function
      expect(what(final(branch("message", "messages")), both, ["message", "review"])).toEqual([
        `${REMOVER_FUNCTION} has no branch that lets a 'review' verdict go once its item is gone`,
      ]);
      // a branch that lets the verdict go while its item exists is no remover; nor is a kind named in a refusal
      expect(
        what(
          catalogueOf([
            {
              file: FILE,
              sql: fn(
                REMOVER_FUNCTION,
                "",
                "  IF OLD.item_kind = 'review' THEN RETURN OLD; END IF;\n  RAISE EXCEPTION 'review';",
                "service",
              ),
            },
          ]),
          sql(trigger("review", "reviews")),
          ["review"],
        ),
      ).toEqual([
        `${REMOVER_FUNCTION} has no branch that lets a 'review' verdict go once its item is gone`,
      ]);
      // a built kind whose delete does not call the remover: no trigger, a row-level one, a dropped one,
      // one that names another kind
      const missing = (text: ReturnType<typeof sql>) =>
        what(whole, text, ["review"]).filter((line) => line.startsWith("no AFTER DELETE"));
      const MISSING = `no AFTER DELETE statement trigger calls ${VERDICT_REMOVER}('review'): deleting a 'review' item leaves its verdicts`;
      expect(missing(sql(trigger("message")))).toEqual([MISSING]);
      expect(missing(sql(trigger("review", "reviews", "ROW")))).toEqual([MISSING]);
      expect(
        missing(sql(trigger("review", "reviews"), "DROP TRIGGER reviews_gone ON public.reviews;")),
      ).toEqual([MISSING]);
      expect(
        missing(
          sql(
            trigger("review", "reviews"),
            "DROP TRIGGER reviews_gone ON public.reviews;",
            trigger("review", "reviews"),
          ),
        ),
      ).toEqual([]);
      // the remover not declared at all
      expect(
        removerFindings(catalogueOf([{ file: FILE, sql: "" }]), both, ["review"]).map(
          (hit) => hit.what,
        ),
      ).toEqual([`${REMOVER_FUNCTION} is not declared`]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-10 a reader of the standing names its track and never takes the total",
    () => {
      const real = realCatalogue();
      const sources = serverSources(ROOT);
      const readers = standingTotalReaders(real, sources);
      // not vacuous: the one reader of the total on the tree is my_standing, which hands the answer
      // whole; the server's own reader (contact-hold.ts) is scanned, and so is no test file
      expect(readers.map((reader) => reader.key)).toEqual(["my_standing"]);
      expect(sources.map((source) => source.file)).toContain("src/server/messages/contact-hold.ts");
      expect(sources.filter((source) => /\.test\.tsx?$/.test(source.file))).toEqual([]);
      const found = readers.map((reader) => reader.key);
      const allowances = readAllowlist(join(ROOT, TOTAL_ALLOWLIST), found);
      expect(totalFindings(readers, new Set(allowances.keys()))).toEqual([]);
      expect(totalFindings(readers, new Set())).toHaveLength(1);

      // planted readers in SQL, read by the same function
      const planted = (...sql: string[]) => catalogueOf([{ file: FILE, sql: sql.join("\n") }]);
      const body = (statement: string, name = "total_probe") =>
        fn(name, "p_person uuid", statement, "service");
      const sqlWhat = (...sql: string[]) =>
        standingTotalReaders(planted(...sql), []).map((hit) => hit.what);
      const TAKES = (name: string, form: string) =>
        `${name} takes the standing's total (${form}): name the track, #>> '{messaging,strikes}' or #>> '{posting,strikes}'`;
      const READS = "reads the total from the answer";
      const WHOLE = "hands the whole answer on, the total included";
      for (const [statement, form] of [
        [
          "  IF (public.standing_state(p_person) ->> 'strikes')::integer > 0 THEN RETURN NULL; END IF;",
          READS,
        ],
        ["  RETURN to_jsonb(standing_state(p_person, NULL) -> 'strikes');", READS],
        [
          "  IF (public.standing_state(p_person) #>> '{strikes}')::integer > 0 THEN RETURN NULL; END IF;",
          READS,
        ],
        [
          "  IF ((public.standing_state(p_person)) ->> 'strikes')::integer > 0 THEN RETURN NULL; END IF;",
          READS,
        ],
        [
          "  v_st := public.standing_state(p_person);\n  IF (v_st ->> 'strikes')::integer > 0 THEN RETURN NULL; END IF;",
          READS,
        ],
        [
          "  SELECT public.standing_state(p_person) INTO v_st;\n  IF v_st #>> '{strikes}' IS NOT NULL THEN RETURN NULL; END IF;",
          READS,
        ],
        ["  RETURN public.standing_state(p_person, NULL);", WHOLE],
        ["  v_st := public.standing_state(p_person);\n  RETURN v_st;", WHOLE],
      ] as const)
        expect(sqlWhat(body(statement)), statement).toEqual([TAKES("total_probe", form)]);
      // both forms in one body are both named
      expect(
        sqlWhat(
          body(
            "  IF (public.standing_state(p_person) ->> 'strikes')::integer > 0 THEN NULL; END IF;\n  RETURN public.standing_state(p_person);",
          ),
        ),
      ).toEqual([TAKES("total_probe", `${WHOLE}; ${READS}`)]);
      // a track named, another key, a comment and a function that is no reader pass
      expect(
        sqlWhat(
          body(
            "  IF (public.standing_state(p_person) #>> '{messaging,strikes}')::integer > 0 THEN RETURN NULL; END IF;",
            "track_messaging",
          ),
          body(
            "  IF (public.standing_state(p_person) -> 'posting' ->> 'strikes')::integer > 0 THEN RETURN NULL; END IF;",
            "track_posting",
          ),
          body(
            "  v_st := public.standing_state(p_person);\n  IF (v_st #>> '{messaging,strikes}')::integer > 0 OR (v_st ->> 'frozen')::boolean THEN RETURN NULL; END IF;",
            "track_variable",
          ),
          body("  RETURN public.standing_state(p_person) -> 'list';", "list_only"),
          body("  -- (public.standing_state(p_person) ->> 'strikes')\n  RETURN 1;", "a_comment"),
          body("  RETURN jsonb_build_object('strikes', 1);", "builds_only"),
        ),
      ).toEqual([]);
      // only the last declaration counts: a reader a later declaration renames to its track is gone
      expect(
        standingTotalReaders(
          catalogueOf([
            {
              file: "supabase/migrations/20990101000000_a.sql",
              sql: body("  RETURN (public.standing_state(p_person) ->> 'strikes')::integer;"),
            },
            {
              file: "supabase/migrations/20990101000001_b.sql",
              sql: body(
                "  RETURN (public.standing_state(p_person) #>> '{messaging,strikes}')::integer;",
              ),
            },
          ]),
          [],
        ),
      ).toEqual([]);

      // planted readers in a server file, read by the same function: the line of each is named
      const none = catalogueOf([{ file: FILE, sql: "" }]);
      const FILE_TS = "src/server/planted.ts";
      const lines = (text: string, file = FILE_TS) =>
        standingTotalReaders(none, [{ file, text }]).map((hit) => hit.line);
      const NAME = 'await service.rpc("standing_state", { p_person });';
      expect(lines(`${NAME}\nconst Answer = z.object({ strikes: z.number() });`)).toEqual([2]);
      expect(lines(`${NAME}\nreturn answer.data.strikes > 0;`)).toEqual([2]);
      expect(lines(`${NAME}\nreturn answer.data?.strikes > 0;`)).toEqual([2]);
      expect(lines(`${NAME}\nconst { strikes } = data;`)).toEqual([2]);
      expect(lines(`${NAME}\nconst n = data["strikes"];`)).toEqual([2]);
      expect(lines(`${NAME}\ntype Standing = { strikes: number };`)).toEqual([2]);
      expect(lines(`await service.rpc("my_standing");\nconst n = data.strikes;`)).toEqual([2]);
      // a track named passes, in a read, a shape, a binding and an index; so does a file that reads
      // no standing at all, and a comment
      expect(
        lines(
          [
            NAME,
            "const a = answer.data.messaging.strikes;",
            "const b = z.object({ messaging: z.object({ strikes: z.number() }) });",
            "const { messaging: { strikes } } = data;",
            'const c = data["posting"]["strikes"];',
            "const d = data.posting?.strikes;",
            "// data.strikes is the total",
          ].join("\n"),
        ),
      ).toEqual([]);
      expect(lines("const n = data.strikes;\nconst { strikes } = row;")).toEqual([]);
      // the walk reads the server's non-test files and no others
      const dir = mkdtempSync(join(tmpdir(), "cf-msg-10-"));
      try {
        mkdirSync(join(dir, "src", "server", "deep"), { recursive: true });
        writeFileSync(join(dir, "src", "server", "a.ts"), "export const a = 1;\n");
        writeFileSync(join(dir, "src", "server", "a.test.ts"), "export const b = 1;\n");
        writeFileSync(join(dir, "src", "server", "deep", "c.tsx"), "export const c = 1;\n");
        writeFileSync(join(dir, "src", "server", "notes.md"), "standing_state\n");
        expect(serverSources(dir).map((source) => source.file)).toEqual([
          "src/server/a.ts",
          "src/server/deep/c.tsx",
        ]);

        // the allowlist: a line whose reader names its track is stale, an expired one fails
        const list = join(dir, "allowlist.txt");
        writeFileSync(list, "my_standing | planted | 2999-01-01\n");
        const census = ["my_standing"];
        const hits: string[] = [];
        expect([...readAllowlist(list, census)]).toHaveLength(1);
        expect(() => readAllowlist(list, hits)).toThrow("stale allowance");
        writeFileSync(list, "my_standing | planted | 2020-01-01\n");
        expect(() => readAllowlist(list, census)).toThrow("expired allowance");
        // a reader in a file is allowed by its path alone
        writeFileSync(list, `${FILE_TS} | planted | 2999-01-01\n`);
        const file = standingTotalReaders(none, [{ file: FILE_TS, text: `${NAME}\nx.strikes;` }]);
        const sites = file.map((reader) => reader.key);
        const allowed = readAllowlist(list, sites);
        expect(totalFindings(file, new Set(allowed.keys()))).toEqual([]);
        expect(totalFindings(file, new Set())).toHaveLength(1);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-8 a messaging door's refusal code is in the client's list and has its words",
    () => {
      const manifestText = readFileSync(join(ROOT, "scripts/doors/manifest.txt"), "utf8");
      const tree = readDoorWords(typedProgram(ROOT), ROOT);
      const facts = codeFacts(manifestText, tree.codes, wordedCodes(tree));
      // not vacuous: the doors of every messaging family are found, some of their codes are worded by a
      // family (beyond the gate codes), and the allowlist's lines each name a code still without words
      for (const door of [
        "appeal_strike",
        "conversation_block",
        "listing_question_ask",
        "my_seller_tools",
        "reveal_listing_contact",
        "saved_reply_set",
        "seller_away_set",
      ])
        expect([...facts.doors.keys()], door).toContain(door);
      expect(facts.doors.size).toBeGreaterThanOrEqual(15);
      expect(
        [...facts.doors.values()]
          .flat()
          .filter((code) => facts.worded.has(code) && !GATE_CODES.has(code)),
      ).not.toHaveLength(0);
      const keys = unwordedCodes(facts);
      const allowances = readAllowlist(join(ROOT, CODES_ALLOWLIST), keys);
      expect(codeFindings(facts, new Set(allowances.keys()))).toEqual([]);

      // planted bypasses read by the same functions: a door of the real manifest, renamed and given codes
      const real = manifestText
        .split("\n")
        .find((line) => line.startsWith("conversation_block(uuid)"));
      expect(real).toBeDefined();
      const plant = (name: string, codes: string) =>
        (real ?? "")
          .replace("conversation_block(uuid)", `${name}(uuid)`)
          .replace("badValue,conversationNotFound,nothingChanged,notSignedIn", codes);
      const read = (
        line: string,
        client: Record<string, string[]>,
        worded: string[],
        allowed: string[] = [],
      ) =>
        codeFindings(
          codeFacts(
            line,
            new Map(Object.entries(client).map(([door, codes]) => [door, new Set(codes)])),
            new Set(worded),
          ),
          new Set(allowed),
        ).map((hit) => hit.what);
      const line = plant("conversation_plant", "badValue,plantedCode,notSignedIn");
      const ALL = ["badValue", "plantedCode", "notSignedIn"];
      expect(isMessagingDoor("conversation_plant")).toBe(true);
      // a code the client's list lacks for the door
      expect(read(line, { conversation_plant: ["badValue", "notSignedIn"] }, ALL)).toEqual([
        "conversation_plant answers plantedCode, which the client's list (door-codes.generated.ts) does not hold for it",
      ]);
      expect(read(line, {}, ALL)).toHaveLength(3);
      // a code no gate word and no family's words carry, unless a line of the allowlist names it
      const NO_WORDS = [
        `conversation_plant answers plantedCode, which no gate word and no family's words carry (allowlist: ${CODES_ALLOWLIST})`,
      ];
      expect(read(line, { conversation_plant: ALL }, ["badValue", "notSignedIn"])).toEqual(
        NO_WORDS,
      );
      expect(
        read(line, { conversation_plant: ALL }, ["badValue", "notSignedIn"], ["plantedCode"]),
      ).toEqual([]);
      expect(read(line, { conversation_plant: ALL }, ALL)).toEqual([]);
      // a door outside the messaging families is judged by door-words.ts, not here
      expect(isMessagingDoor("admin_plant")).toBe(false);
      expect(read(plant("admin_plant", "badValue,plantedCode,notSignedIn"), {}, [])).toEqual([]);

      // the allowlist: a line whose code has gained words is stale, an expired one fails
      const dir = mkdtempSync(join(tmpdir(), "cf-msg-8-"));
      const list = join(dir, "allowlist.txt");
      try {
        // the census of the planted line before and after its code gained words
        const census = unwordedCodes(codeFacts(line, new Map(), new Set(["badValue"])));
        const found = unwordedCodes(codeFacts(line, new Map(), new Set(ALL)));
        writeFileSync(list, "plantedCode | planted | 2999-01-01\n");
        expect([...readAllowlist(list, census)]).toHaveLength(1);
        expect(() => readAllowlist(list, found)).toThrow("stale allowance");
        writeFileSync(list, "plantedCode | planted | 2020-01-01\n");
        expect(() => readAllowlist(list, census)).toThrow("expired allowance");
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-11 every messaging function that service_role alone may execute has a caller",
    () => {
      const real = judgedCallers(readCallerTree(ROOT));
      const keys = uncalledNames(real);
      const allowances = readAllowlist(join(ROOT, CALLERS_ALLOWLIST), keys);
      expect(callerFindings(real, new Set(allowances.keys()))).toEqual([]);
      // not vacuous: the starter's answer is judged, and its caller is the server's
      expect(real.find((fn) => fn.name === "message_starter_answer")?.by).toContain(
        "src/server/messages/starter.ts",
      );

      const AT = "supabase/migrations/20990101000000_planted.sql";
      const probe = (body: string) => fn("probe_core", "p_id uuid", body, "service");
      const callers = (sql: string[], source = "export {};") => {
        const judged = judgedCallers({
          migrations: [{ file: AT, sql: ["-- e2e-areas: messages", ...sql].join("\n") }],
          sources: [{ file: "src/server/planted.ts", text: source }],
        });
        return judged.find((one) => one.name === "probe_core");
      };
      const found = (sql: string[], source?: string) =>
        callerFindings(
          [callers(sql, source)].flatMap((one) => (one === undefined ? [] : [one])),
          new Set(),
        ).map((hit) => hit.what.split(" ")[0]);

      // planted bypasses: no caller, itself, a proof's block, a server file's comment
      const bare = probe("  RETURN '{}';");
      expect(found([bare])).toEqual(["probe_core"]);
      expect(found([probe("  PERFORM public.probe_core(p_id);")])).toEqual(["probe_core"]);
      expect(
        found([bare, "DO $proof$ BEGIN PERFORM public.probe_core(NULL); END $proof$;"]),
      ).toEqual(["probe_core"]);
      expect(found([bare], '// service.rpc("probe_core")\n/* "probe_core" */\nexport {};')).toEqual(
        ["probe_core"],
      );
      // and each of the five callers, which is none
      expect(callers([bare], 'await service.rpc("probe_core");')?.by).toEqual([
        "src/server/planted.ts",
      ]);
      expect(
        callers([
          bare,
          fn("probe_door", "p_id uuid", "  PERFORM public.probe_core(p_id);", "browser"),
        ])?.by,
      ).toEqual(["sql probe_door"]);
      expect(
        callers([
          bare,
          "CREATE TRIGGER probe_gone AFTER DELETE ON public.messages FOR EACH ROW EXECUTE FUNCTION public.probe_core();",
        ])?.by,
      ).toEqual(["trigger messages"]);
      expect(
        callers([
          bare,
          "INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('probe-run', 'sql', 'probe_core', 60);",
          "SELECT cron.schedule('probe-run', '*/1 * * * *', 'SELECT public.job_run(''probe-run'')');",
        ])?.by,
      ).toEqual(["job probe-run"]);
      expect(
        callers([
          bare,
          "SELECT cron.schedule('probe-run', '*/1 * * * *', 'SELECT public.probe_core(NULL)');",
        ])?.by,
      ).toEqual(["cron probe-run"]);
      // a function a browser may run, and one of no messaging migration, are not judged
      expect(callers([fn("probe_core", "p_id uuid", "  RETURN '{}';", "browser")])).toBeUndefined();
      expect(judgedCallers({ migrations: [{ file: AT, sql: bare }], sources: [] })).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-12 every notice event that names a row to act on has a door its person may call",
    () => {
      const tree = realCatalogue();
      expect(eventDoorFindings(tree)).toEqual([]);
      // not vacuous: the events that need an act are classed with a door
      expect(EVENT_READS["questions.to_answer"]).toBe("my_listing_questions");
      expect(Object.values(EVENT_READS).filter((door) => door !== null).length).toBeGreaterThan(8);

      // planted: the event without its door (contract 4's), and with the door closed to people
      const reads = (grants: "browser" | "service" | "none") =>
        eventDoorFindings(
          planted(
            ...(grants === "none"
              ? []
              : [fn("my_listing_questions", "p_limit integer", "  RETURN '{}';", grants)]),
          ),
          ["questions.to_answer"],
        );
      const NO_DOOR = [
        "questions.to_answer names a row to act on and no signed-in person may call my_listing_questions",
      ];
      expect(reads("none")).toEqual(NO_DOOR);
      expect(reads("service")).toEqual(NO_DOOR);
      expect(reads("browser")).toEqual([]);
      // an event nobody classed
      expect(eventDoorFindings(planted(), ["planted.event"])).toEqual([
        "planted.event has no line in EVENT_READS: name its reading door, or null",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MSG-13 every reason the report sheet offers is one the report door accepts",
    () => {
      const client = clientReasons(serviceText(ROOT));
      const door = doorReasons(realCatalogue());
      // not vacuous: both lists are read whole
      expect(client).toContain("scam");
      expect(door).toContain("minor");
      expect(reasonFindings(client, door)).toEqual([]);

      // planted: a client reason the door refuses, and lists that cannot be read
      const bad = clientReasons('export const REPORT_REASONS = ["scam", "offensive"] as const;');
      expect(reasonFindings(bad, door)).toEqual([
        "the client reports 'offensive', which conversation_report refuses",
      ]);
      expect(reasonFindings(clientReasons("const other = 1;"), door)).toHaveLength(1);
      expect(reasonFindings(client, doorReasons(planted()))).toHaveLength(1);
    },
    TREE_SCAN_MS,
  );
});
