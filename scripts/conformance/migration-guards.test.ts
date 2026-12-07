import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { FLOOR_STAMP } from "../ci/migration-time";
import { walkFiles } from "./kit";

import { declarationsOf, lastDeclarations, type LastDeclaration } from "./migration-reader";
import {
  dialLiteralHeads,
  explainPlanBlocks,
  headSha,
  lockOrderOffenders,
  newRuleLines,
  parkHeads,
  realPickHeads,
  realRowHeads,
  ALLOWANCE_CEILING,
  ALLOWANCE_END,
  splitByAllowlist,
  statementHead,
  tableCreatesOutsideProofs,
} from "./migration-guards";

/**
 * The tests and CI turn 2 (INC-1207) — the migration guard's proof rules on the reader, on
 * planted SQL. scripts/check-migrations.sh runs them through the reader's CLI and proves, by its
 * own self-tests, that a reader that does not finish fails each guard.
 */

/** A migration's text as the rules read it: its UTF-8 bytes, one character per byte. */
const bytes = (sql: string) => Buffer.from(sql, "utf8").toString("latin1");

const proof = (body: string) => `DO $proof$\nDECLARE v uuid;\nBEGIN\n${body}\nEND $proof$;\n`;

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
      { fn: "s2_x", file: "20261204060000_a.sql" },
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
    expect(lockOrderOffenders(lastDeclarations(process.cwd()))).toEqual([]);
  }, 30_000);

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
        "<dir>/20261204060000_planted.sql: lock-order s2_x locks a screening_appeals row before the ad's (INC-1480)",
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
});
