import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { report, TREE_SCAN_MS, walkFiles } from "./kit";
import {
  holders,
  keysOf,
  marketKeysOf,
  outsideDeleteFindings,
  removalFindings,
  removalProblems,
  REMOVER,
  stepsOf,
} from "./scratch-market-removal";
import { migrationSources, replayDdl, type DeleteAction } from "./schema-state";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor stage 2 B4, Part D (INC-1475) — a scratch market is removed whole. Every key to `countries`
 * or `markets` that holds the registry row in place has a step in the one remover or a line in the
 * allowlist; each rule is proven on a planted key or line through the same functions.
 * Stage 2 b12, Part D (INC-1535): SMR-6 and SMR-7 — no other e2e file deletes a market's rows by the
 * market's own key; the one remover does.
 */

const BASE = [
  "CREATE TABLE public.countries (code char(2) PRIMARY KEY);",
  "CREATE TABLE public.markets (country_code char(2) PRIMARY KEY);",
].join("\n");
const sourcesOf = (sql: string) => [{ file: "x.sql", sql: `${BASE}\n${sql}` }];
const PLANTED_KEY =
  "CREATE TABLE public.shelf (country_code char(2) REFERENCES public.countries(code));";
const STEP = 'await supabase.from("shelf").delete().eq("country_code", code);';
const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop() as string, { recursive: true, force: true });
});

const problemsOf = (sql: string, remover: string, lines: string[]) => {
  const dir = mkdtempSync(join(tmpdir(), "smr-"));
  temps.push(dir);
  const path = join(dir, "allowlist.txt");
  writeFileSync(path, `${lines.join("\n")}\n`);
  const sources = sourcesOf(sql);
  return removalProblems(replayDdl(sources), sources, remover, path);
};
const LINE = (table: string) =>
  `${table} | the scratch user's removal takes the rows first | permanent`;

describe("a scratch market is removed whole (Cursor stage 2 B4, Part D, INC-1475)", () => {
  it("SMR-1 a key that holds a market with neither a step nor a line fails; a step and a line together fail", () => {
    expect(problemsOf(PLANTED_KEY, "", [])).toEqual([
      expect.stringContaining("shelf holds a market"),
    ]);
    expect(problemsOf(PLANTED_KEY, STEP, [])).toEqual([]);
    expect(problemsOf(PLANTED_KEY, "", [LINE("shelf")])).toEqual([]);
    expect(problemsOf(PLANTED_KEY, STEP, [LINE("shelf")])).toEqual([
      expect.stringContaining("shelf has a step"),
    ]);
    // a comment is no step, and a key that cascades or sets null holds nothing
    expect(problemsOf(PLANTED_KEY, `// ${STEP}`, [])).toHaveLength(1);
    expect(
      problemsOf(
        "CREATE TABLE public.shelf (country_code char(2) REFERENCES public.countries(code) ON DELETE CASCADE);",
        "",
        [],
      ),
    ).toEqual([]);
    expect(
      problemsOf(
        "CREATE TABLE public.shelf (country_code char(2) REFERENCES public.countries(code) ON DELETE SET NULL);",
        "",
        [],
      ),
    ).toEqual([]);
  });

  it("SMR-2 a line for a table that holds no market is stale and fails; so does a line named twice", () => {
    expect(() => problemsOf(PLANTED_KEY, STEP, [LINE("ghost")])).toThrow("stale allowance");
    expect(() => problemsOf(PLANTED_KEY, "", [LINE("shelf"), LINE("shelf")])).toThrow(
      "duplicate key",
    );
  });

  it(
    "SMR-3 the tree: every table that holds a market has its step or its line",
    () => {
      const sources = migrationSources(process.cwd());
      // the 27 keys ethio-staging held when the census was written (7 Dec): the replay merged with the DO block's
      expect(holders(replayDdl(sources), sources).length).toBeGreaterThanOrEqual(27);
      expect(stepsOf(STEP)).toEqual(new Set(["shelf"]));
      expect(removalFindings(process.cwd())).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("SMR-4 a key of each grammar is replayed with the delete action it declares", () => {
    const actions: Array<[string, DeleteAction]> = [
      ["ON DELETE CASCADE", "CASCADE"],
      ["ON DELETE SET NULL", "SET NULL"],
      ["ON DELETE RESTRICT", "RESTRICT"],
      ["", "NO ACTION"],
    ];
    for (const [clause, expected] of actions) {
      const grammars: Array<[string, string]> = [
        [
          "a table's FOREIGN KEY clause",
          `CREATE TABLE public.ta (country_code char(2), FOREIGN KEY (country_code) REFERENCES public.countries(code) ${clause});`,
        ],
        [
          "a column's REFERENCES",
          `CREATE TABLE public.ta (country_code char(2) REFERENCES public.countries(code) ${clause});`,
        ],
        [
          "an added constraint",
          `CREATE TABLE public.ta (country_code char(2));\nALTER TABLE public.ta ADD CONSTRAINT tf_fk FOREIGN KEY (country_code) REFERENCES public.countries(code) ${clause};`,
        ],
        [
          "an added column",
          `CREATE TABLE public.ta (id int);\nALTER TABLE public.ta ADD COLUMN country_code char(2) REFERENCES public.countries(code) ${clause};`,
        ],
        [
          "a DO block's key",
          [
            "CREATE TABLE public.ta (country_code char(2));",
            "DO $k$ BEGIN FOR v_t, v_c IN VALUES ('ta', 'country_code') LOOP",
            `EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES public.countries (code) ${clause}', v_t, 'k', v_c);`,
            "END LOOP; END $k$;",
          ].join("\n"),
        ],
      ];
      for (const [grammar, sql] of grammars) {
        const sources = sourcesOf(sql);
        const keys = keysOf(replayDdl(sources), sources).filter((key) => key.table === "ta");
        expect({ grammar, clause, keys: keys.map((key) => key.onDelete) }).toEqual({
          grammar,
          clause,
          keys: [expected],
        });
      }
    }
    // a DO block's key replaces the replayed key on its table and column, as that block drops the old key
    const sources = sourcesOf(
      [
        "CREATE TABLE public.tb (country_code char(2) REFERENCES public.countries(code) ON DELETE CASCADE);",
        "DO $k$ BEGIN FOR v_t, v_c IN VALUES ('tb', 'country_code') LOOP",
        "EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES public.markets (country_code) ON DELETE RESTRICT', v_t, 'k', v_c);",
        "END LOOP; END $k$;",
      ].join("\n"),
    );
    expect(holders(replayDdl(sources), sources)).toEqual([
      { table: "tb", column: "country_code", target: "markets", onDelete: "RESTRICT" },
    ]);
  });

  it("SMR-5 a table whose every write one mechanism holds is stepped by a call of it; a commented call or another name is none", () => {
    const sql =
      "CREATE TABLE public.legal_documents (country_code char(2) REFERENCES public.markets(country_code));";
    const call = 'await removeMarketLegalChain(supabase, "l2b", code);';
    expect(stepsOf(call)).toEqual(new Set(["legal_documents"]));
    expect(problemsOf(sql, call, [])).toEqual([]);
    expect(problemsOf(sql, "", [])).toEqual([
      expect.stringContaining("legal_documents holds a market"),
    ]);
    expect(problemsOf(sql, `// ${call}`, [])).toHaveLength(1);
    expect(problemsOf(sql, `/* ${call} */`, [])).toHaveLength(1);
    expect(problemsOf(sql, 'await removeLegalChain(supabase, "l2b", code);', [])).toHaveLength(1);
    expect(problemsOf(sql, call, [LINE("legal_documents")])).toEqual([
      expect.stringContaining("legal_documents has a step"),
    ]);
    expect(problemsOf(sql, "", [LINE("legal_documents")])).toEqual([]);
  });

  it("SMR-6 the tree: no e2e file but the remover deletes a table by the market key the remover steps it by", () => {
    const keys = marketKeysOf(readFileSync(REMOVER, "utf8"));
    expect(keys.size).toBeGreaterThanOrEqual(20);
    expect(keys.has("market_settings.country_code")).toBe(true);
    expect(keys.has("listings.home_country_code")).toBe(true);
    expect(keys.has("user_roles.scope_country")).toBe(true);
    // INC-1589: the one table no key holds a market by, whose staff notices the remover takes.
    expect(keys.has("notices.country_code")).toBe(true);
    const files = walkFiles(["e2e"], { ext: ["ts"] }).map((name) => ({
      name,
      text: readFileSync(name, "utf8"),
    }));
    expect(files.length).toBeGreaterThan(100);
    expect(report(outsideDeleteFindings(files, keys))).toBe("");
  });

  it("SMR-7 planted: a delete by a market key fails by line; a delete by id, another column, another table, a comment and the remover pass", () => {
    const keys = new Set(["market_settings.country_code", "user_roles.scope_country"]);
    const spec = (body: string) => [{ name: "e2e/planted.spec.ts", text: body }];
    const planted = [
      "afterEach(async () => {",
      '  await supabase.from("market_settings").delete().eq("country_code", code);',
      "  await supabase",
      '    .from("user_roles")',
      "    .delete()",
      '    .in("scope_country", codes);',
      "});",
    ].join("\n");
    expect(outsideDeleteFindings(spec(planted), keys).map((f) => f.line)).toEqual([2, 4]);
    for (const clean of [
      'await supabase.from("market_settings").delete().eq("id", id);',
      'await supabase.from("user_roles").delete().eq("user_id", id);',
      'await supabase.from("other_table").delete().eq("country_code", code);',
      '// await supabase.from("market_settings").delete().eq("country_code", code);',
      'await supabase.from("market_settings").select("x").eq("country_code", code);',
    ])
      expect(outsideDeleteFindings(spec(clean), keys)).toEqual([]);
    expect(outsideDeleteFindings([{ name: REMOVER, text: planted }], keys)).toEqual([]);
    expect([
      ...marketKeysOf(
        [
          '// await supabase.from("hidden").delete().eq("country_code", code);',
          'check("x", await supabase.from("market_settings").delete().eq("country_code", code));',
          'check("y", await supabase.from("seller_places").delete().eq("home_country_code", code));',
          'check("z", await supabase.from("protected_handles").delete().in("name_id", ids));',
        ].join("\n"),
      ),
    ]).toEqual(["market_settings.country_code", "seller_places.home_country_code"]);
  });
});
