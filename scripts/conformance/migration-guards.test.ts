import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { FLOOR_STAMP } from "../ci/migration-time";
import { TREE_SCAN_MS, walkFiles } from "./kit";

import {
  adChildTables,
  adChildTablesOf,
  declarationsOf,
  lastDeclarations,
  lastDeclarationsOf,
  listingUpdateTriggers,
  listingUpdateTriggersOf,
  type AdChildren,
  type LastDeclaration,
} from "./migration-reader";
import {
  ACCOUNT_BAN_SECRET_AFTER,
  AI_FEATURES_AFTER,
  SCREENING_SECRET_AFTER,
  SCREENING_WORDS_AFTER,
  dialLiteralHeads,
  explainPlanBlocks,
  headSha,
  holdMarkOffenders,
  holdWriters,
  lockOrderLine,
  lockOrderOffenders,
  LOCK_ORDER,
  LOCK_TABLE,
  newRuleLines,
  PROOF_HYGIENE_AFTER,
  PROOF_HYGIENE_TABLES,
  parkCensusHeads,
  parkHeads,
  realPickHeads,
  realRowHeads,
  realRowTables,
  ALLOWANCE_CEILING,
  ALLOWANCE_END,
  splitByAllowlist,
  statementHead,
  tableCreatesOutsideProofs,
  wholeTableCalls,
  WHOLE_TABLE_FLOOR,
} from "./migration-guards";

/**
 * The tests and CI turn 2 (INC-1207) — the migration guard's proof rules on the reader, on
 * planted SQL. scripts/check-migrations.sh runs them through the reader's CLI and proves, by its
 * own self-tests, that a reader that does not finish fails each guard.
 */

/** A migration's text as the rules read it: its UTF-8 bytes, one character per byte. */
const bytes = (sql: string) => Buffer.from(sql, "utf8").toString("latin1");

const proof = (body: string) => `DO $proof$\nDECLARE v uuid;\nBEGIN\n${body}\nEND $proof$;\n`;

/**
 * A read of the repository's own tree, made at its first call and kept for the file: its cost grows
 * with every migration, and several tests judge the same tree.
 */
const readOnce = <T>(read: () => T): (() => T) => {
  let held: T | undefined;
  return () => (held ??= read());
};
const treeDeclarations = readOnce(() => lastDeclarations(process.cwd()));
const treeTriggers = readOnce(() => listingUpdateTriggers(process.cwd()));
const treeChildTables = readOnce(() => adChildTables(process.cwd()));

describe("the migration guard's proof rules (INC-1207)", () => {
  it("MGR-9 a proof's scratch table is set aside only when created, dropped and namespaced there; a top-level or commented table is judged as written", () => {
    const scratch = proof(
      "  EXECUTE format('CREATE TABLE public.%I (id int)', 'e2e_mig_t');\n" +
        "  EXECUTE format('DROP TABLE public.%I', 'e2e_mig_t');",
    );
    expect(tableCreatesOutsideProofs(bytes(scratch))).toEqual([]);
    expect(
      tableCreatesOutsideProofs(bytes(scratch.replace(/ {2}EXECUTE format\('DROP[^\n]*\n/, ""))),
    ).toEqual([{ line: 4 }]);
    expect(
      tableCreatesOutsideProofs(bytes(scratch.replaceAll("e2e_mig_t", "scratch_t"))),
    ).toHaveLength(1);
    expect(
      tableCreatesOutsideProofs(bytes(`${scratch}CREATE TABLE public.top (id int);\n`)),
    ).toEqual([{ line: 7 }]);
    expect(
      tableCreatesOutsideProofs(bytes("-- CREATE TABLE public.only_named (id int);\nSELECT 1;\n")),
    ).toEqual([]);
  });

  it("MGR-10 a proof statement reading an identity or reference row is named by its head, comments kept; a scratch key anywhere in it, or a read only a comment names, is not", () => {
    const sql = proof(
      "  -- the base principal\n  SELECT id INTO v FROM public.profiles WHERE handle = 'x';\n" +
        "  UPDATE public.attributes SET depends_on = NULL WHERE id = v;\n" +
        "  -- e2e-mig- scratch row\n  DELETE FROM auth.users WHERE id = v;\n" +
        "  -- SELECT id FROM public.user_roles WHERE true\n  PERFORM 1;\n" +
        "  SELECT id INTO v FROM public.user_roles WHERE email LIKE 'e2e-mig-%';",
    );
    expect(realRowHeads(bytes(sql))).toEqual([
      "BEGIN -- the base principal SELECT id INTO v FROM public.profiles WHERE handle = 'x'",
      "UPDATE public.attributes SET depends_on = NULL WHERE id = v",
    ]);
  });

  it("MGR-11 a proof that picks a country, language or currency by ORDER BY … LIMIT 1 is refused unless a scratch key names it", () => {
    const sql = proof(
      "  SELECT code INTO v FROM public.languages ORDER BY code LIMIT 1;\n" +
        "  SELECT code INTO v FROM public.countries WHERE code LIKE 'e2e_mig_%' ORDER BY code LIMIT 1;\n" +
        "  SELECT code INTO v FROM public.currencies WHERE code = 'XZ';",
    );
    expect(realPickHeads(bytes(sql))).toEqual([
      "BEGIN SELECT code INTO v FROM public.languages ORDER BY code LIMIT 1",
    ]);
  });

  it("MGR-12 a head folds ASCII whitespace and is cut at 120 bytes, so a key written by that cut still matches", () => {
    const wide = `SELECT id INTO v FROM public.profiles WHERE note = '${"—".repeat(40)}'`;
    const head = statementHead(bytes(`\n\t ${wide}`));
    expect(head.length).toBe(120);
    expect(Buffer.from(head, "latin1").length).toBe(120);
    expect(head.startsWith("SELECT id INTO v FROM public.profiles WHERE note = '")).toBe(true);
    expect(statementHead("  a \u00a0 b  ")).toBe("a \u00a0 b");
  });

  it("MGR-13 the allowlist names a head as written or by its sha256; a stale sha, a line with too few cells and an unlisted head are refused", () => {
    const head = "BEGIN SELECT id INTO v FROM public.profiles WHERE handle = 'a' || 'b'";
    expect(headSha(head)).toBe("9dacdee4ae630a9d");
    const offenders = [
      `supabase/migrations/1_a.sql: ${head}`,
      "supabase/migrations/1_a.sql: UPDATE public.attributes SET x = 1 WHERE id = v",
      "supabase/migrations/2_b.sql: DELETE FROM auth.users WHERE id = v",
      "supabase/migrations/3_c.sql: SELECT 1 FROM public.profiles",
    ];
    const allowlist = [
      "# a comment",
      "",
      "1_a.sql | sha256:9dacdee4ae630a9d | delimiter-safe key",
      "1_a.sql | UPDATE public.attributes SET x = 1 WHERE id = v | the proof's own row",
      "2_b.sql | sha256:0000000000000000 | stale",
      "3_c.sql | SELECT 1 FROM public.profiles |",
    ].join("\n");
    expect(splitByAllowlist(offenders, allowlist)).toEqual({
      refused: [
        "supabase/migrations/2_b.sql: DELETE FROM auth.users WHERE id = v",
        "supabase/migrations/3_c.sql: SELECT 1 FROM public.profiles",
      ],
      allowed: [
        "1_a.sql | sha256:9dacdee4ae630a9d | delimiter-safe key",
        "1_a.sql | UPDATE public.attributes SET x = 1 WHERE id = v | the proof's own row",
      ],
      problems: [],
    });
  });

  it("MGR-14 the tree's own run judges the allowlist's lines: a stale line, a file stamped after the ceiling, a line with no reason and one with another end are each a problem; a clean line is none (cursor bundle C2a, Part G)", () => {
    const head = "SELECT id INTO v FROM public.profiles LIMIT 1";
    const offenders = [
      `supabase/migrations/20261007000001_a.sql: ${head}`,
      `supabase/migrations/20261201000000_b.sql: ${head}`,
    ];
    const judge = { ceiling: ALLOWANCE_CEILING };
    const clean = `20261007000001_a.sql | ${head} | a landed proof | ${ALLOWANCE_END}`;
    expect(splitByAllowlist(offenders, clean, judge).problems).toEqual([]);
    const problems = (list: string) => splitByAllowlist(offenders, list, judge).problems;
    // a stale line: it matches no offender
    expect(
      problems(
        `${clean}\n20261007000001_a.sql | SELECT 1 FROM public.profiles | gone | ${ALLOWANCE_END}`,
      ),
    ).toEqual([
      `allowlist line 2: matches no statement of the tree (stale): 20261007000001_a.sql | SELECT 1 FROM public.profiles | gone | ${ALLOWANCE_END}`,
    ]);
    // a new file: stamped after the lane's last migration, though it matches an offender
    expect(problems(`20261201000000_b.sql | ${head} | a new file | ${ALLOWANCE_END}`)).toEqual([
      `allowlist line 1: 20261201000000_b.sql is stamped after ${ALLOWANCE_CEILING}; a new file takes no line`,
    ]);
    // no reason; another end
    expect(problems(`20261007000001_a.sql | ${head} |`)[0]).toContain("no reason");
    expect(problems(`20261007000001_a.sql | ${head} | a landed proof | 2026-12-31`)).toEqual([
      `allowlist line 1: its end is not "${ALLOWANCE_END}": 20261007000001_a.sql | ${head} | a landed proof | 2026-12-31`,
    ]);
    // without the judge nothing is a problem, as before
    expect(splitByAllowlist(offenders, `20261007000001_a.sql | ${head} |`).problems).toEqual([]);
  });

  it("MGR-19 a proof statement that writes a SITE dial row (country_code IS NULL) is refused unless marked -- park (DEC-350), on its own line after the ';' or in its own lines; a mark on the previous statement's line, a market row and a read are not (INC-1478)", () => {
    const sql = proof(
      "  UPDATE public.screening_dials SET value = 1 WHERE dial = 'a' AND country_code IS NULL;\n" +
        "  UPDATE public.screening_dials SET value = 2 WHERE dial = 'b' AND country_code IS NULL; -- park (DEC-350)\n" +
        "  -- park (DEC-350)\n  DELETE FROM public.screening_dials d WHERE d.dial = 'c' AND d.country_code IS NULL;\n" +
        "  UPDATE public.screening_dials SET value = 3 WHERE dial = 'd' AND country_code IS NULL;\n" +
        "  UPDATE public.screening_dials SET value = 4 WHERE dial = 'e' AND country_code = v; -- park (DEC-350)\n" +
        "  PERFORM 1 FROM public.screening_dials WHERE country_code IS NULL;",
    );
    expect(parkHeads(bytes(sql))).toEqual([
      "BEGIN UPDATE public.screening_dials SET value = 1 WHERE dial = 'a' AND country_code IS NULL",
      "UPDATE public.screening_dials SET value = 3 WHERE dial = 'd' AND country_code IS NULL",
    ]);
  });

  it("MGR-16 a proof statement that calls a dial-writing door with a literal dial that does not start e2e_mig_ is refused, in a call and in the doubled quotes of a call built as text (INC-1478)", () => {
    const sql = proof(
      "  v := public.admin_set_screening_dial('e2e_mig_x', NULL, 1, 'why');\n" +
        "  v := public.admin_seal_screening_dial('first.pass_mark.new', 0.5, 0, 1, 'why');\n" +
        "  v := public.admin_set_screening_dial('tries.max', 'XW', 2, 'why');\n" +
        "  EXECUTE 'SELECT public.admin_set_screening_dial(''e2e_mig_y'', NULL, 1, ''why'')';\n" +
        "  EXECUTE 'SELECT public.admin_set_screening_dial(''refused_tries.per_day'', NULL, 1, ''why'')';\n" +
        "  v := public.admin_set_screening_dial(p_dial, NULL, 1, 'why');",
    );
    expect(dialLiteralHeads(bytes(sql))).toEqual([
      "v := public.admin_seal_screening_dial('first.pass_mark.new', 0.5, 0, 1, 'why')",
      "v := public.admin_set_screening_dial('tries.max', 'XW', 2, 'why')",
      "EXECUTE 'SELECT public.admin_set_screening_dial(''refused_tries.per_day'', NULL, 1, ''why'')'",
    ]);
  });

  const decl = (file: string, text: string): Map<string, LastDeclaration> =>
    new Map(declarationsOf(text).map((d) => [d.fn, { ...d, file }]));
  const FN = (body: string) =>
    "CREATE OR REPLACE FUNCTION public.s2_x(p uuid) RETURNS void LANGUAGE plpgsql AS $f$\nBEGIN\n" +
    body +
    "\nEND;\n$f$;\n";

  it("MGR-17 a function that locks a screening_appeals row before the ad's is refused; the ad first, one table only, a lock only a comment names, and the tree's own functions are not (INC-1480, DEC-566)", () => {
    const lock = (table: string) => `  PERFORM 1 FROM public.${table} t WHERE t.id = p FOR UPDATE;`;
    const wrong = FN(`${lock("screening_appeals")}\n${lock("listings")}`);
    expect(lockOrderOffenders(decl("20261204060000_a.sql", wrong))).toEqual([
      { fn: "s2_x", file: "20261204060000_a.sql", pair: "screening_appeals -> listings" },
    ]);
    for (const right of [
      FN(`${lock("listings")}\n${lock("screening_appeals")}`),
      FN(lock("screening_appeals")),
      FN(lock("listings")),
      FN(
        `  -- FOR UPDATE on listings\n${lock("screening_appeals")}\n  PERFORM 1 FROM public.listings WHERE id = p;`,
      ),
    ])
      expect(lockOrderOffenders(decl("20261204060000_a.sql", right))).toEqual([]);
    // the tree's own functions hold the three tables in order, through calls and the ad's triggers,
    // and take the ad's row before a row of any of its child tables (INC-1599)
    expect(lockOrderOffenders(treeDeclarations(), treeTriggers())).toEqual([]);
    expect(lockOrderOffenders(treeDeclarations(), treeTriggers(), treeChildTables())).toEqual([]);
  }, 30_000);

  /** A function that takes a lock by one `FOR UPDATE` (or the lock with SKIP LOCKED) on one table. */
  const take = (table: string, tail = "") =>
    `  PERFORM 1 FROM public.${table} t WHERE t.id = p FOR UPDATE${tail};`;
  const named = (fn: string, body: string) =>
    `CREATE OR REPLACE FUNCTION public.${fn}(p uuid) RETURNS void LANGUAGE plpgsql AS $f$\nBEGIN\n${body}\nEND;\n$f$;\n`;
  const offendersOf = (file: string, text: string, triggers: Record<string, string> = {}) =>
    lockOrderOffenders(decl(file, text), new Map(Object.entries(triggers)));

  it("MGR-22 a function that holds a job's row and then waits on its ad or its appeal is refused, the pair named; the order the other way, a table held twice and an UPDATE that is no lock of the three are not (INC-1521)", () => {
    expect(LOCK_TABLE.source).toBe(LOCK_ORDER.join("|"));
    expect(
      offendersOf("20261208025000_a.sql", FN(`${take("screening_jobs")}\n${take("listings")}`)),
    ).toEqual([{ fn: "s2_x", file: "20261208025000_a.sql", pair: "screening_jobs -> listings" }]);
    expect(
      offendersOf(
        "20261208025000_a.sql",
        FN(`${take("screening_jobs")}\n${take("screening_appeals")}`),
      ),
    ).toEqual([
      { fn: "s2_x", file: "20261208025000_a.sql", pair: "screening_jobs -> screening_appeals" },
    ]);
    // an UPDATE is a lock of its table
    expect(
      offendersOf(
        "20261208025000_a.sql",
        FN(
          `${take("screening_jobs")}\n  UPDATE public.screening_appeals SET state = 'x' WHERE id = p;`,
        ),
      ).map((offender) => offender.pair),
    ).toEqual(["screening_jobs -> screening_appeals"]);
    for (const right of [
      FN(`${take("listings")}\n${take("screening_appeals")}\n${take("screening_jobs")}`),
      FN(`${take("listings")}\n${take("screening_jobs")}\n${take("screening_jobs")}`),
      FN(`${take("screening_jobs")}\n${take("screening_jobs")}`),
      FN("  UPDATE public.screening_dials SET value = 1 WHERE dial = 'x';"),
      FN(`  -- ${take("screening_jobs")}\n${take("listings")}`),
    ])
      expect(offendersOf("20261208025000_a.sql", right)).toEqual([]);
  });

  it("MGR-23 a lock taken with SKIP LOCKED or NOWAIT waits on nothing: a job taken that way, then an appeal taken that way, is no offender; the same appeal taken with a wait is (INC-1521)", () => {
    const skip = " SKIP LOCKED";
    expect(
      offendersOf(
        "20261208025000_a.sql",
        FN(`${take("screening_jobs", skip)}\n${take("screening_appeals", skip)}`),
      ),
    ).toEqual([]);
    expect(
      offendersOf(
        "20261208025000_a.sql",
        FN(`${take("screening_jobs", " NOWAIT")}\n${take("listings", " NOWAIT")}`),
      ),
    ).toEqual([]);
    expect(
      offendersOf(
        "20261208025000_a.sql",
        FN(`${take("screening_jobs", skip)}\n${take("screening_appeals")}`),
      ).map((offender) => offender.pair),
    ).toEqual(["screening_jobs -> screening_appeals"]);
  });

  it("MGR-24 the order is read through a call and through the AFTER UPDATE triggers of an ad: a function whose call reaches the ad's lock after its job's, or whose ad update fires a trigger that locks a job before its own appeal lock, is refused; a call that follows the order is not (INC-1521)", () => {
    const callee = named("s2_ad_first", take("listings"));
    const caller = named("s2_x", `${take("screening_jobs")}\n  PERFORM public.s2_ad_first(p);`);
    expect(offendersOf("20261208025000_a.sql", callee + caller)).toEqual([
      { fn: "s2_x", file: "20261208025000_a.sql", pair: "screening_jobs -> listings" },
    ]);
    const inOrder = named(
      "s2_y",
      `${take("listings")}\n  PERFORM public.s2_job_last(p);\n${take("screening_jobs")}`,
    );
    expect(
      offendersOf("20261208025000_a.sql", named("s2_job_last", take("screening_jobs")) + inOrder),
    ).toEqual([]);
    // the ad's own update fires its AFTER UPDATE trigger, which takes a job: an appeal lock after it waits
    const trig = named("s2_trigger_fn", take("screening_jobs"));
    const updater = named(
      "s2_z",
      `  UPDATE public.listings SET status = 'x' WHERE id = p;\n${take("screening_appeals")}`,
    );
    expect(offendersOf("20261208025000_a.sql", trig + updater)).toEqual([]);
    expect(
      offendersOf("20261208025000_a.sql", trig + updater, { s2_entry: "s2_trigger_fn" }),
    ).toEqual([
      { fn: "s2_z", file: "20261208025000_a.sql", pair: "screening_jobs -> screening_appeals" },
    ]);
    // the triggers are read from the files' CREATE / DROP TRIGGER statements: only AFTER UPDATE on the ad, newest declaration
    const trigger = (name: string, when: string, table: string, fn: string) =>
      `CREATE TRIGGER ${name} ${when} ON public.${table} FOR EACH ROW EXECUTE FUNCTION public.${fn}();\n`;
    const files = (...sql: string[]) =>
      sql.map((text, index) => ({ file: `2026120802500${String(index)}_t.sql`, sql: text }));
    expect([
      ...listingUpdateTriggersOf(
        files(
          trigger("t_a", "AFTER UPDATE", "listings", "f_a") +
            trigger("t_b", "AFTER INSERT OR UPDATE OF status", "listings", "f_b") +
            trigger("t_c", "BEFORE UPDATE", "listings", "f_c") +
            trigger("t_d", "AFTER UPDATE", "screening_jobs", "f_d") +
            trigger("t_e", "AFTER INSERT", "listings", "f_e") +
            trigger("t_f", "AFTER UPDATE", "listings", "f_f") +
            "-- " +
            trigger("t_g", "AFTER UPDATE", "listings", "f_g"),
          "DROP TRIGGER IF EXISTS t_f ON public.listings;\n" +
            trigger("t_a", "AFTER UPDATE", "listings", "f_a2"),
        ),
      ),
    ]).toEqual([
      ["t_a", "f_a2"],
      ["t_b", "f_b"],
    ]);
  });

  it("MGR-25 a proof statement that reads public.ai_features in a file stamped after 20261207111000 is refused; the same text in that file, in an older one or with no file named passes, and a scratch key sets it aside (INC-1522)", () => {
    const read = proof(
      "  SELECT enabled INTO v FROM public.ai_features WHERE feature = 'name_check';",
    );
    const head = "BEGIN SELECT enabled INTO v FROM public.ai_features WHERE feature = 'name_check'";
    expect(AI_FEATURES_AFTER).toBe("20261207111000");
    expect(realRowHeads(bytes(read), "20261207111001_a.sql")).toEqual([head]);
    expect(realRowHeads(bytes(read), "supabase/migrations/20261208025000_a.sql")).toEqual([head]);
    for (const file of ["20261207111000_a.sql", "20261104000000_a.sql", ""])
      expect(realRowHeads(bytes(read), file)).toEqual([]);
    const scratch = proof(
      "  SELECT enabled INTO v FROM public.ai_features WHERE feature = 'e2e-mig-name_check';",
    );
    expect(realRowHeads(bytes(scratch), "20261208025000_a.sql")).toEqual([]);
    // every table the lint names for a newer file is read by its pattern, and the older list is the original one
    expect(realRowTables("20261207111000")).toEqual([
      "user_roles",
      "profiles",
      "user_directory",
      "locations",
      "categories",
      "attributes",
    ]);
    for (const table of realRowTables("20261207111001"))
      expect(
        realRowHeads(
          bytes(proof(`  SELECT 1 INTO v FROM public.${table} WHERE true;`)),
          "20261207111001_a.sql",
        ),
      ).toHaveLength(1);
    // the shell's reader mode names it as the other real-row heads
    const dir = mkdtempSync(join(tmpdir(), "mgr25-"));
    try {
      writeFileSync(join(dir, "20261208025000_planted.sql"), read);
      writeFileSync(join(dir, "20261207111000_planted.sql"), read);
      const run = (name: string) =>
        execFileSync(
          "bun",
          ["scripts/conformance/migration-reader.ts", "--real-rows", join(dir, name)],
          { encoding: "latin1" },
        )
          .split("\n")
          .filter((line) => line !== "")
          .map((line) => line.replace(dir, "<dir>"));
      expect(run("20261208025000_planted.sql")).toEqual([
        `<dir>/20261208025000_planted.sql: ${head}`,
      ]);
      expect(run("20261207111000_planted.sql")).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);

  it("MGR-27 a proof statement that reads or writes public.screening_words in a file stamped after 20261208140300 is refused; the same text in that file, in an older one or with no file named passes, and a scratch key sets it aside", () => {
    expect(SCREENING_WORDS_AFTER).toBe("20261208140300");
    const read = proof("  SELECT word INTO v FROM public.screening_words WHERE true;");
    const head = "BEGIN SELECT word INTO v FROM public.screening_words WHERE true";
    for (const file of ["20261208140301_a.sql", "supabase/migrations/20261208150000_a.sql"])
      expect(realRowHeads(bytes(read), file), file).toEqual([head]);
    for (const file of ["20261208140300_a.sql", "20261208140000_a.sql", "20261208025000_a.sql", ""])
      expect(realRowHeads(bytes(read), file), file).toEqual([]);
    // a write is judged as a read is, and a scratch key anywhere in the statement sets it aside
    const update = proof("  UPDATE public.screening_words SET active = false WHERE true;");
    const remove = proof("  DELETE FROM public.screening_words WHERE true;");
    for (const sql of [update, remove])
      expect(realRowHeads(bytes(sql), "20261208140301_a.sql")).toHaveLength(1);
    const scratch = proof(
      "  SELECT word INTO v FROM public.screening_words WHERE word = 'e2e-mig-abc';",
    );
    expect(realRowHeads(bytes(scratch), "20261208140301_a.sql")).toEqual([]);
    // the list for each stamp: the original six, ai_features after its stamp, screening_words after its own
    const six = [
      "user_roles",
      "profiles",
      "user_directory",
      "locations",
      "categories",
      "attributes",
    ];
    expect(realRowTables("20261208140300")).toEqual([...six, "ai_features"]);
    expect(realRowTables("20261208140301")).toEqual([...six, "ai_features", "screening_words"]);
    // a parked write on the table is the lint's for a newer file, and off the list for an older one
    const parked = proof(
      "  UPDATE public.screening_words SET active = true WHERE id = v; -- park (DEC-350)",
    );
    expect(parkCensusHeads(bytes(parked), "20261208140301_a.sql")).toEqual([]);
    expect(parkCensusHeads(bytes(parked), "20261208025000_a.sql")).toHaveLength(1);
    // the other tables of the list are still judged in a newer file
    for (const table of realRowTables("20261208140301"))
      expect(
        realRowHeads(
          bytes(proof(`  SELECT 1 INTO v FROM public.${table} WHERE true;`)),
          "20261208140301_a.sql",
        ),
        table,
      ).toHaveLength(1);
  });

  it("MGR-26 the park census: a parked statement that writes a table off the real-row lint's list is refused, one on the list or on screening_dials is not, an unparked write is another rule's, and the tree's own parked statements all hold (INC-1522)", () => {
    const parked = (statement: string) => proof(`  ${statement} -- park (DEC-350)`);
    const off = parked("UPDATE public.market_settings SET value = 1 WHERE country_code = 'XZ';");
    expect(parkCensusHeads(bytes(off), "20261208025000_a.sql")).toEqual([
      "BEGIN UPDATE public.market_settings SET value = 1 WHERE country_code = 'XZ'",
    ]);
    // a parked write on the dials is that rule's own; on a real-row table it is the lint's
    for (const sql of [
      parked(
        "UPDATE public.screening_dials SET value = 1 WHERE dial = 'a' AND country_code IS NULL;",
      ),
      parked("UPDATE public.profiles SET handle = 'x' WHERE id = v;"),
      parked("SELECT 1 INTO v FROM public.market_settings FOR UPDATE SKIP LOCKED;"),
    ])
      expect(parkCensusHeads(bytes(sql), "20261208025000_a.sql")).toEqual([]);
    // the list grew for newer files: ai_features is on it after the stamp, off it before
    const feature = parked("UPDATE public.ai_features SET enabled = true WHERE feature = 'x';");
    expect(parkCensusHeads(bytes(feature), "20261208025000_a.sql")).toEqual([]);
    expect(parkCensusHeads(bytes(feature), "20261207111000_a.sql")).toHaveLength(1);
    // the mark on the line after the ';' (a statement built as text) and in the statement's own lines
    const textual = proof(
      "  v := format('UPDATE public.market_settings SET value = 1 WHERE country_code = %L;', c) || ' -- park (DEC-350)';",
    );
    expect(parkCensusHeads(bytes(textual), "20261208025000_a.sql")).toHaveLength(1);
    // a write nobody parked is not this census's
    expect(
      parkCensusHeads(
        bytes(proof("  UPDATE public.market_settings SET value = 1 WHERE country_code = 'XZ';")),
        "20261208025000_a.sql",
      ),
    ).toEqual([]);
    // the shell's reader reports it for a file at the floor or later, with the tree's other rules
    expect(newRuleLines([{ file: "20261208025000_a.sql", sql: bytes(off) }])).toEqual([
      "20261208025000_a.sql: park-census a parked statement writes a table the real-row lint does not judge (INC-1522): BEGIN UPDATE public.market_settings SET value = 1 WHERE country_code = 'XZ'",
    ]);
    expect(newRuleLines([{ file: "20261204055959_a.sql", sql: bytes(off) }])).toEqual([]);
    // the tree's own parked statements all name a table of the list or screening_dials
    const tree = walkFiles([join(process.cwd(), "supabase", "migrations")], { ext: ["sql"] }).map(
      (file) => ({ file, sql: readFileSync(file, "latin1") }),
    );
    expect(tree.flatMap(({ file, sql }) => parkCensusHeads(sql, file))).toEqual([]);
    expect(
      tree.filter(({ sql }) => sql.includes("-- park (DEC-350)")).map(({ file }) => file).length,
    ).toBeGreaterThan(0);
  }, 60_000);

  it("MGR-18 the shell's reader mode (--real-rows) names the three rules on a planted file stamped at the floor or later, and none on one stamped before it", () => {
    const dir = mkdtempSync(join(tmpdir(), "mgr18-"));
    try {
      const planted = [
        proof(
          "  UPDATE public.screening_dials SET value = 1 WHERE dial = 'a' AND country_code IS NULL;\n" +
            "  v := public.admin_set_screening_dial('tries.max', NULL, 1, 'why');",
        ),
        FN(
          "  PERFORM 1 FROM public.screening_appeals WHERE id = p FOR UPDATE;\n  PERFORM 1 FROM public.listings WHERE id = p FOR UPDATE;",
        ),
      ].join("\n");
      const at = (stamp: string) => join(dir, `${stamp}_planted.sql`);
      writeFileSync(at("20261204060000"), planted);
      writeFileSync(at("20261204055959"), planted);
      const run = (file: string) =>
        execFileSync("bun", ["scripts/conformance/migration-reader.ts", "--real-rows", file], {
          encoding: "latin1",
        })
          .split("\n")
          .filter((line) => line !== "")
          .map((line) => line.replace(dir, "<dir>"));
      expect(run(at("20261204060000"))).toEqual([
        "<dir>/20261204060000_planted.sql: BEGIN UPDATE public.screening_dials SET value = 1 WHERE dial = 'a' AND country_code IS NULL",
        "<dir>/20261204060000_planted.sql: v := public.admin_set_screening_dial('tries.max', NULL, 1, 'why')",
        "<dir>/20261204060000_planted.sql: lock-order s2_x waits on a row of the order ad, appeal, job after it holds a later one: screening_appeals -> listings (INC-1480, INC-1521)",
      ]);
      expect(run(at("20261204055959"))).toEqual([]);
      expect(newRuleLines([{ file: "20261204055959_a.sql", sql: planted }])).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);

  it("MGR-21 a proof that compares an EXPLAIN's text with no SET LOCAL of a planner setting in its block is refused from the floor, judged by the file's own mark; a block that sets one, a block with no comparison, a file under the floor and the tree's own files are not (INC-1524)", () => {
    const explainBlock = (extra: string) =>
      proof(`  FOR v_line IN EXECUTE 'EXPLAIN SELECT 1' LOOP v := v_line; END LOOP;\n${extra}`);
    const unsetCompare = explainBlock(
      "  IF v_plan NOT LIKE '%some_idx%' THEN RAISE EXCEPTION 'x'; END IF;",
    );
    const setCompare = explainBlock(
      "  SET LOCAL enable_seqscan = off;\n  IF position('some_idx' IN v_plan) = 0 THEN RAISE EXCEPTION 'x'; END IF;",
    );
    const noCompare = explainBlock("  RAISE NOTICE 'plan %', v_plan;");
    const mark = (version: string) =>
      `\nINSERT INTO public.migration_marks (version) VALUES ('${version}') ON CONFLICT DO NOTHING;\n`;
    const lines = (file: string, sql: string) => newRuleLines([{ file, sql }]);

    // planted: stamped at the floor by its name, refused; its head is named
    const refused = lines(`${FLOOR_STAMP}_planted.sql`, unsetCompare);
    expect(refused).toHaveLength(1);
    expect(refused[0]).toContain(`${FLOOR_STAMP}_planted.sql: explain-plan`);
    expect(refused[0]).toContain(
      "DO $proof$ DECLARE v uuid; BEGIN FOR v_line IN EXECUTE 'EXPLAIN SELECT 1'",
    );
    expect(explainPlanBlocks(unsetCompare)).toHaveLength(1);
    // a planner setting in the same block, a block that compares nothing, and a regexp comparison
    expect(lines(`${FLOOR_STAMP}_planted.sql`, setCompare)).toEqual([]);
    expect(lines(`${FLOOR_STAMP}_planted.sql`, noCompare)).toEqual([]);
    expect(
      explainPlanBlocks(explainBlock("  IF v_plan ~ 'Seq Scan' THEN RAISE EXCEPTION 'x'; END IF;")),
    ).toHaveLength(1);
    // a setting in ANOTHER block is not this block's
    expect(
      explainPlanBlocks(`${unsetCompare}${proof("  SET LOCAL enable_seqscan = off;")}`),
    ).toHaveLength(1);
    // the same planted block in a file under the floor: not judged
    expect(lines("20261207125959_planted.sql", unsetCompare)).toEqual([]);
    // judged by the file's own mark: named before the floor, marked at it
    expect(lines("20261207111000_planted.sql", unsetCompare + mark(FLOOR_STAMP))).toHaveLength(1);
    expect(lines("20261207111000_planted.sql", unsetCompare + mark("20261207100700"))).toEqual([]);
    // the shell's reader mode names it too
    const dir = mkdtempSync(join(tmpdir(), "mgr21-"));
    try {
      const at21 = (name: string) => join(dir, name);
      writeFileSync(at21(`${FLOOR_STAMP}_planted.sql`), unsetCompare);
      writeFileSync(at21("20261207125959_planted.sql"), unsetCompare);
      const run = (file: string) =>
        execFileSync("bun", ["scripts/conformance/migration-reader.ts", "--real-rows", file], {
          encoding: "latin1",
        })
          .split("\n")
          .filter((line) => line !== "");
      expect(run(at21(`${FLOOR_STAMP}_planted.sql`))).toHaveLength(1);
      expect(run(at21("20261207125959_planted.sql"))).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    // the tree's own files from the floor (file 10 among them) hold the rule
    const tree = walkFiles([join(process.cwd(), "supabase", "migrations")], { ext: ["sql"] }).map(
      (file) => ({ file, sql: readFileSync(file, "latin1") }),
    );
    expect(newRuleLines(tree).filter((line) => line.includes("explain-plan"))).toEqual([]);
  }, 60_000);

  it("MGR-28 a proof statement that reads or writes public.screening_secret in a file stamped after 20261209050700 is refused; the same text in that file, in an older one or with no file named passes, and a scratch key sets it aside (INC-1538)", () => {
    expect(SCREENING_SECRET_AFTER).toBe("20261209050700");
    const read = proof("  SELECT secret INTO v FROM public.screening_secret WHERE true;");
    const head = "BEGIN SELECT secret INTO v FROM public.screening_secret WHERE true";
    for (const file of ["20261209050701_a.sql", "supabase/migrations/20261210000000_a.sql"])
      expect(realRowHeads(bytes(read), file), file).toEqual([head]);
    for (const file of ["20261209050700_a.sql", "20261208140301_a.sql", ""])
      expect(realRowHeads(bytes(read), file), file).toEqual([]);
    const update = proof("  UPDATE public.screening_secret SET secret = v WHERE true;");
    const remove = proof("  DELETE FROM public.screening_secret WHERE true;");
    for (const sql of [update, remove])
      expect(realRowHeads(bytes(sql), "20261209050701_a.sql")).toHaveLength(1);
    const scratch = proof(
      "  SELECT secret INTO v FROM public.screening_secret WHERE note = 'e2e-mig-abc';",
    );
    expect(realRowHeads(bytes(scratch), "20261209050701_a.sql")).toEqual([]);
    // the list for each stamp: screening_words, then the secret after its own stamp
    expect(realRowTables("20261209050700")).toContain("screening_words");
    expect(realRowTables("20261209050700")).not.toContain("screening_secret");
    expect(realRowTables("20261209050701")).toContain("screening_secret");
    // every table of the list is still judged in a newer file
    for (const table of realRowTables("20261209050701"))
      expect(
        realRowHeads(
          bytes(proof(`  SELECT 1 INTO v FROM public.${table} WHERE true;`)),
          "20261209050701_a.sql",
        ),
        table,
      ).toHaveLength(1);
  });

  it("MGR-34 a proof statement that reads or writes one of the seven tables of INC-1442 in a file stamped after 20261221020000 is refused; the same text in that file, in an older one or with no file named passes, and a scratch key sets it aside", () => {
    expect(PROOF_HYGIENE_AFTER).toBe("20261221020000");
    expect([...PROOF_HYGIENE_TABLES]).toEqual([
      "pause_switches",
      "role_permissions",
      "market_settings",
      "listing_packages",
      "level_overrides",
      "package_prices",
      "level_ranks",
    ]);
    for (const table of PROOF_HYGIENE_TABLES) {
      const read = proof(`  SELECT 1 INTO v FROM public.${table} WHERE true;`);
      const head = `BEGIN SELECT 1 INTO v FROM public.${table} WHERE true`;
      for (const file of ["20261221020001_a.sql", "supabase/migrations/20261222000000_a.sql"])
        expect(realRowHeads(bytes(read), file), `${table} ${file}`).toEqual([head]);
      for (const file of ["20261221020000_a.sql", "20261209050701_a.sql", ""])
        expect(realRowHeads(bytes(read), file), `${table} ${file}`).toEqual([]);
      for (const sql of [
        proof(`  UPDATE public.${table} SET x = 1 WHERE true;`),
        proof(`  DELETE FROM public.${table} WHERE true;`),
      ])
        expect(realRowHeads(bytes(sql), "20261221020001_a.sql"), table).toHaveLength(1);
      const scratch = proof(`  UPDATE public.${table} SET x = 1 WHERE name_en LIKE 'e2e-mig-%';`);
      expect(realRowHeads(bytes(scratch), "20261221020001_a.sql"), table).toEqual([]);
    }
    // an insert of a scratch row is no read, and the list for each stamp grows once
    expect(
      realRowHeads(
        bytes(proof("  INSERT INTO public.market_settings (country_code) VALUES ('XZ');")),
        "20261221020001_a.sql",
      ),
    ).toEqual([]);
    expect(realRowTables("20261221020000")).toEqual(realRowTables("20261209050701"));
    expect(realRowTables("20261221020001")).toEqual([
      ...realRowTables("20261209050701"),
      ...PROOF_HYGIENE_TABLES,
    ]);
    // every table of the list is still judged in a newer file
    for (const table of realRowTables("20261221020001"))
      expect(
        realRowHeads(
          bytes(proof(`  SELECT 1 INTO v FROM public.${table} WHERE true;`)),
          "20261221020001_a.sql",
        ),
        table,
      ).toHaveLength(1);
  });

  it("MGR-39 a proof statement that reads or writes public.account_ban_secret is refused from the file that makes the table; the same text in an older file or with no file named passes, and a scratch key sets it aside (cursor-s2f1)", () => {
    expect(ACCOUNT_BAN_SECRET_AFTER).toBe("20270101222403");
    const read = proof("  SELECT secret INTO v FROM public.account_ban_secret WHERE true;");
    const head = "BEGIN SELECT secret INTO v FROM public.account_ban_secret WHERE true";
    // the file that makes the table, and a newer one
    for (const file of ["20270101222404_a.sql", "supabase/migrations/20270201000000_a.sql"])
      expect(realRowHeads(bytes(read), file), file).toEqual([head]);
    for (const file of ["20270101222403_a.sql", "20261221020001_a.sql", ""])
      expect(realRowHeads(bytes(read), file), file).toEqual([]);
    for (const sql of [
      proof("  UPDATE public.account_ban_secret SET secret = v WHERE true;"),
      proof("  DELETE FROM public.account_ban_secret WHERE true;"),
    ])
      expect(realRowHeads(bytes(sql), "20270101222404_a.sql")).toHaveLength(1);
    const scratch = proof(
      "  SELECT secret INTO v FROM public.account_ban_secret WHERE note = 'e2e-mig-abc';",
    );
    expect(realRowHeads(bytes(scratch), "20270101222404_a.sql")).toEqual([]);
    expect(realRowTables("20270101222404")).toEqual([
      ...realRowTables("20270101222403"),
      "account_ban_secret",
    ]);
  });

  /** A function that moves an ad to a status by the one UPDATE, with the mark writing as the test gives it. */
  const mover = (set: string, rest = "") =>
    `CREATE OR REPLACE FUNCTION public.s2_hold(p uuid) RETURNS void LANGUAGE plpgsql AS $f$\nBEGIN\n  UPDATE public.listings SET ${set} WHERE id = p;\n${rest}\nEND;\n$f$;\n`;
  const heldOffenders = (text: string, file = "20261209050100_planted.sql") =>
    holdMarkOffenders(decl(file, text));

  it("HWM-1 every function whose newest body moves an ad to held writes the screening mark's severe key in the same body: the tree's own do, the state machine's move is found, and the census reads nothing but code (INC-1551)", () => {
    const last = treeDeclarations();
    // the census finds the one writer of the status, and every writer it finds writes the key
    expect(holdWriters(last)).toContain("transition_listing_core");
    expect(holdMarkOffenders(last)).toEqual([]);
    // the shell's reader mode names the offender of a planted file stamped at the floor or later, and only that
    const bad = mover("status = 'held', updated_at = now()");
    expect(newRuleLines([{ file: "20261209050100_planted.sql", sql: bad }])).toEqual([
      "20261209050100_planted.sql: hold-mark s2_hold moves an ad to held and writes no severe mark in the same body (INC-1551)",
    ]);
    expect(newRuleLines([{ file: "20261204055959_planted.sql", sql: bad }])).toEqual([]);
  }, 60_000);

  it("HWM-2 a planted body that moves an ad to held without writing the severe key is refused; the key written true or false, by a status that is no hold, by a comment or by a read of the key is judged as the rule reads it (INC-1551)", () => {
    const refused = [{ fn: "s2_hold", file: "20261209050100_planted.sql" }];
    // the hold with no key, the key only read, the key only in a comment, the key written for another status
    expect(heldOffenders(mover("status = 'held', updated_at = now()"))).toEqual(refused);
    expect(
      heldOffenders(
        mover(
          "status = 'held', updated_at = now()",
          "  PERFORM 1 WHERE (SELECT screening->>'severe' FROM public.listings WHERE id = p) = 'true';",
        ),
      ),
    ).toEqual(refused);
    expect(
      heldOffenders(
        mover(
          "status = 'held', updated_at = now()",
          "  -- screening = jsonb_build_object('severe', true)",
        ),
      ),
    ).toEqual(refused);
    // the key written in the same body, true or false, in each of the forms a body writes it
    for (const set of [
      "status = 'held', screening = coalesce(screening, '{}'::jsonb) || jsonb_build_object('severe', false)",
      "status = 'held', screening = jsonb_build_object('severe', true)",
      "status = 'held', screening = jsonb_set(coalesce(screening, '{}'::jsonb), '{severe}', 'true'::jsonb)",
      "status = 'held', screening = '{\"severe\": false}'::jsonb",
      "status = p_new, screening = CASE WHEN p_new = 'held' THEN screening || jsonb_build_object('severe', v) ELSE screening END",
    ])
      expect(heldOffenders(mover(set)), set).toEqual([]);
    // a body that names held without moving an ad to it (a read, another table, another status) is no hold writer
    for (const text of [
      mover("status = 'removed'", "  PERFORM 1 FROM public.listings WHERE status = 'held';"),
      mover("title = 'held'"),
      named("s2_reader", "  PERFORM 1 FROM public.listings WHERE status = 'held' AND id = p;"),
      named("s2_other", "  UPDATE public.screening_jobs SET state = 'held' WHERE id = p;"),
    ])
      expect(holdWriters(decl("20261209050100_planted.sql", text))).toEqual([]);
  });

  /** Child tables as `adChildTablesOf` reads them from the tree: photo, job and verdict rows hang from an ad; a reading from a verdict. */
  const kids: AdChildren = new Map([
    ["listing_photos", "direct"],
    ["screening_jobs", "direct"],
    ["screening_verdicts", "direct"],
    ["screening_readings", "keyed"],
  ]);
  const kidOffenders = (text: string, file = "20261213100000_planted.sql") =>
    lockOrderOffenders(decl(file, text), new Map(), kids).map((offender) => offender.pair);
  /** An UPDATE of one table's row. */
  const write = (table: string) => `  UPDATE public.${table} SET note = 'x' WHERE id = p;`;
  /** The ad's row taken as the migration of INC-1599 takes it: no key update, before any child row. */
  const adFirst = "  PERFORM 1 FROM public.listings l WHERE l.id = p FOR NO KEY UPDATE;";

  it("MGR-29 a function that holds a row of one of an ad's child tables and then waits on the ad's row is refused, the pair named, in the three shapes of the INC-1599 circle; the ad first, one table only, a lock that waits on nothing, a weak lock and a core a door calls are not", () => {
    // the photo doors' shape: a photo row, then the ad
    expect(kidOffenders(named("s2_x", `${write("listing_photos")}\n${write("listings")}`))).toEqual(
      ["listing_photos -> listings"],
    );
    // the record door's shape: a job's row, then a verdict (an INSERT into a direct child takes a key share on the ad)
    expect(
      kidOffenders(
        named(
          "s2_x",
          `${take("screening_jobs")}\n  INSERT INTO public.screening_verdicts (job_id) VALUES (p);`,
        ),
      ),
    ).toEqual(["screening_jobs -> listings"]);
    // a delete of a child row and a share lock of one hold it as well; a named table and its schema are read alike
    for (const held of [
      "  DELETE FROM public.listing_photos WHERE id = p;",
      "  PERFORM 1 FROM listing_photos t WHERE t.id = p FOR SHARE;",
      take("listing_photos"),
    ])
      expect(kidOffenders(named("s2_x", `${held}\n${take("listings")}`)), held).toEqual([
        "listing_photos -> listings",
      ]);
    // the same writers with the ad's row taken first, as the migration writes it, and the ad alone
    for (const right of [
      `${adFirst}\n${write("listing_photos")}\n${write("listings")}`,
      `${adFirst}\n${take("screening_jobs")}\n  INSERT INTO public.screening_verdicts (job_id) VALUES (p);`,
      `${write("listings")}\n${write("listing_photos")}`,
      write("listing_photos"),
      write("listings"),
      // an INSERT into a keyed child reaches no ad row; a KEY SHARE read of a child holds nothing a delete of the ad waits on
      `${write("screening_readings")}\n  INSERT INTO public.screening_readings (verdict_id) VALUES (p);\n${write("screening_jobs")}`,
      "  PERFORM 1 FROM public.listing_photos t WHERE t.id = p FOR KEY SHARE;\n" +
        write("listings"),
      // a lock that waits on nothing, and a mention only a comment makes
      `${take("listing_photos", " SKIP LOCKED")}\n${take("listings", " NOWAIT")}`,
      `  -- ${write("listing_photos")}\n${write("listings")}`,
    ])
      expect(kidOffenders(named("s2_x", right)), right).toEqual([]);
    // judged by its own words only: no child tables passed, the first half of the order alone is read
    expect(
      lockOrderOffenders(
        decl(
          "20261213100000_planted.sql",
          named("s2_x", `${write("listing_photos")}\n${write("listings")}`),
        ),
      ),
    ).toEqual([]);
    // a core the door calls after it holds the ad is judged through its caller: the caller that took the ad first is in order, the one that did not is named
    const core = named("s2_core", `${write("listing_photos")}\n${write("listings")}`);
    expect(
      kidOffenders(core + named("s2_door", `${adFirst}\n  PERFORM public.s2_core(p);`)),
    ).toEqual([]);
    expect(kidOffenders(core + named("s2_door", "  PERFORM public.s2_core(p);"))).toEqual([
      "listing_photos -> listings",
    ]);
    // a trigger function is read through the ad's UPDATE that fires it, never as its own entry
    const trigger =
      "CREATE OR REPLACE FUNCTION public.s2_trg() RETURNS trigger LANGUAGE plpgsql AS $f$\nBEGIN\n" +
      `${write("listing_photos")}\n${write("listings")}\n  RETURN NEW;\nEND;\n$f$;\n`;
    expect(kidOffenders(trigger)).toEqual([]);
  });

  it("MGR-30 the ad's child tables are read from the tree's CREATE TABLE and ALTER TABLE statements: a table that references the ad is a direct child, one that references a child a keyed one, a dropped table is none and the reader counts nothing a comment, a proof block or another schema writes (INC-1599)", () => {
    const files = (...sql: string[]) =>
      sql.map((text, index) => ({ file: `2026121300000${String(index)}_t.sql`, sql: text }));
    const read = (...sql: string[]) => [...adChildTablesOf(files(...sql))].sort();
    expect(
      read(
        "CREATE TABLE public.s2_a (id uuid PRIMARY KEY, listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE);\n" +
          "CREATE TABLE public.s2_b (a_id uuid REFERENCES public.s2_a(id));\n" +
          "CREATE TABLE public.s2_c (note text);\n" +
          "CREATE TABLE public.s2_d (owner uuid REFERENCES auth.users(id));",
      ),
    ).toEqual([
      ["s2_a", "direct"],
      ["s2_b", "keyed"],
    ]);
    // a column or a constraint added later, in another file, makes a child; a table that references an ad's child through a later file too
    expect(
      read(
        "CREATE TABLE public.s2_c (id uuid, note text);\nCREATE TABLE public.s2_e (c_id uuid);",
        "ALTER TABLE public.s2_c ADD COLUMN listing_id uuid REFERENCES public.listings(id);",
        "ALTER TABLE ONLY public.s2_e ADD CONSTRAINT s2_e_c FOREIGN KEY (c_id) REFERENCES public.s2_c(id);",
      ),
    ).toEqual([
      ["s2_c", "direct"],
      ["s2_e", "keyed"],
    ]);
    // a table dropped is no child, nor is what hung only from it; created again with no reference it stays none
    expect(
      read(
        "CREATE TABLE public.s2_a (listing_id uuid REFERENCES public.listings(id));\nCREATE TABLE public.s2_b (a_id uuid REFERENCES public.s2_a(id));",
        "DROP TABLE public.s2_a CASCADE;",
        "CREATE TABLE public.s2_a (listing_id uuid);",
      ),
    ).toEqual([]);
    // what a comment, a proof block's scratch table or another schema's table says is no child
    expect(
      read(
        "-- CREATE TABLE public.s2_f (listing_id uuid REFERENCES public.listings(id));\n" +
          "CREATE TABLE other.s2_g (listing_id uuid REFERENCES public.listings(id));\n" +
          proof("  CREATE TABLE public.s2_h (listing_id uuid REFERENCES public.listings(id));"),
      ),
    ).toEqual([]);
    // the ad is never its own child
    expect(
      read("ALTER TABLE public.listings ADD COLUMN parent uuid REFERENCES public.listings(id);"),
    ).toEqual([]);
    // the tree's own: the photo, job and verdict rows hang from the ad, a reading from a verdict
    const own = treeChildTables();
    for (const table of ["listing_photos", "screening_jobs", "screening_verdicts"])
      expect(own.get(table), table).toBe("direct");
    expect(own.get("screening_readings")).toBe("keyed");
    expect(own.has("listings")).toBe(false);
  }, 30_000);

  it("MGR-31 the shell's reader names a child-table pair in its own words, only for a function declared in a file stamped at the floor or later, and the order's own pairs keep theirs (INC-1599)", () => {
    expect(lockOrderLine("a.sql", "s2_x", "screening_appeals -> listings")).toBe(
      "a.sql: lock-order s2_x waits on a row of the order ad, appeal, job after it holds a later one: screening_appeals -> listings (INC-1480, INC-1521)",
    );
    expect(lockOrderLine("a.sql", "s2_x", "listing_photos -> listings")).toBe(
      "a.sql: lock-order s2_x waits on its ad's row after it holds a row of one of the ad's child tables: listing_photos -> listings (INC-1599)",
    );
    const table = {
      file: "20261213000000_table.sql",
      sql: "CREATE TABLE public.s2_kid (id uuid, listing_id uuid REFERENCES public.listings(id));\n",
    };
    const bad = named("s2_x", `${write("s2_kid")}\n${write("listings")}`);
    const planted = (stamp: string) => ({ file: `${stamp}_planted.sql`, sql: bad });
    // the tree's own tables come from the whole tree the reader is handed, the judged files are the planted ones
    expect(newRuleLines([planted("20261213100000")], [table, planted("20261213100000")])).toEqual([
      "20261213100000_planted.sql: lock-order s2_x waits on its ad's row after it holds a row of one of the ad's child tables: s2_kid -> listings (INC-1599)",
    ]);
    expect(newRuleLines([planted("20261204055959")], [table, planted("20261204055959")])).toEqual(
      [],
    );
    // with no table of the tree that hangs from an ad, the same text is no offender
    expect(newRuleLines([planted("20261213100000")], [planted("20261213100000")])).toEqual([]);
  });

  it(
    "MGR-38 a proof never performs a function that reaches rows no list of ids names; the same call with a list, a door by id and a reader pass; no file from the floor does (INC-1731)",
    () => {
      const fns = lastDeclarationsOf([
        {
          file: "001.sql",
          sql: [
            "CREATE FUNCTION public.sweep_core(p_only uuid[] DEFAULT NULL) RETURNS integer LANGUAGE plpgsql AS $$ BEGIN DELETE FROM public.t WHERE at < now() AND (p_only IS NULL OR id = ANY (p_only)); END $$;",
            "CREATE FUNCTION public.sweep() RETURNS integer LANGUAGE sql AS $$ SELECT public.sweep_core(NULL) $$;",
            "CREATE FUNCTION public.claim(p_limit integer) RETURNS void LANGUAGE plpgsql AS $$ BEGIN UPDATE public.t x SET a = 1 WHERE x.id IN (SELECT id FROM public.t LIMIT p_limit); END $$;",
            "CREATE FUNCTION public.door(p_id uuid) RETURNS void LANGUAGE plpgsql AS $$ BEGIN UPDATE public.t SET a = 1, at = now() WHERE id = p_id; END $$;",
            "CREATE FUNCTION public.reader() RETURNS bigint LANGUAGE sql AS $$ SELECT count(*) FROM public.t WHERE at < now() $$;",
          ].join("\n"),
        },
      ]);
      const proof = (call: string) => `DO $p$ BEGIN PERFORM ${call}; END $p$;`;
      for (const call of [
        "public.sweep()",
        "public.sweep_core(NULL)",
        "public.sweep_core()",
        "public.claim(3)",
      ])
        expect(wholeTableCalls(proof(call), fns), call).toHaveLength(1);
      for (const call of [
        "public.sweep_core(ARRAY[v_id])",
        "public.sweep_core(v_ids)",
        "public.door(v_id)",
        "public.reader()",
      ])
        expect(wholeTableCalls(proof(call), fns), call).toEqual([]);
      const dir = join("supabase", "migrations");
      const files = readdirSync(dir)
        .filter((file) => file.endsWith(".sql"))
        .sort()
        .map((file) => ({ file, sql: readFileSync(join(dir, file), "utf8") }));
      const declared = lastDeclarationsOf(files);
      const judged = files.filter(({ file }) => file.slice(0, 14) >= WHOLE_TABLE_FLOOR);
      expect(judged.length).toBeGreaterThan(0);
      expect(
        judged.flatMap(({ file, sql }) =>
          wholeTableCalls(sql, declared).map((fn) => `${file} ${fn}`),
        ),
      ).toEqual([]);
      // Timeout: reads the migrations tree (INC-1394).
    },
    TREE_SCAN_MS,
  );
});
