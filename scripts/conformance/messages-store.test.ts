import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { callableBy, catalogueOf, readCatalogue } from "../doors/catalogue";
import { TREE_SCAN_MS } from "./kit";
import {
  AD_ONLY_FUNCTIONS,
  builtKindsOf,
  insertsOf,
  KIND_FUNCTIONS,
  kindFindings,
  limitProblems,
  migrationFiles,
  readsMessages,
  ruleLimitOf,
  rulesText,
  setsMessageState,
  sqlLimitOf,
  STATE_WRITERS,
  stateFindings,
  storeFindings,
  STORE_FUNCTION,
  writesOf,
} from "./messages-store";

/**
 * Stage 3 b1 — THE CONVERSATIONS STORE'S CENSUS (CF-MSG-1 to CF-MSG-4). Each rule is proven on the
 * real tree (which must pass, and must not pass vacuously) and on planted bypasses read by the
 * same functions.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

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
      const real = readCatalogue(ROOT);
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
    "CF-MSG-2 no function that writes either table is executable by a browser role",
    () => {
      const real = readCatalogue(ROOT);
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
      const real = readCatalogue(ROOT);
      const readers = [...real.functions.values()]
        .filter(
          (entry) =>
            (callableBy(entry, "anon") || callableBy(entry, "authenticated")) &&
            readsMessages(entry.body),
        )
        .map((entry) => entry.name)
        .sort();
      // not vacuous: the two read doors, the report door and the strike's appeal door (cursor-stage3-x1)
      // read messages, and the tree passes
      expect(readers).toEqual([
        "appeal_strike",
        "conversation_messages",
        "conversation_report",
        "my_conversations",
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
      const real = readCatalogue(ROOT);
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
      const real = readCatalogue(ROOT);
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
      const real = readCatalogue(ROOT);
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
});
