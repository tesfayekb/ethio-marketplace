import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { codeOf, report, TREE_SCAN_MS, walkFiles } from "./kit";
import { readWorkflow } from "./workflow-reader";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor stage 2 b12, Part B (DEC-627) — THE LANE SEED READS ONLY WHERE A TEMPORARY BACKEND IS MADE.
 * `supabase/lane-seed/screening-gates.sql` opens the screening gates (the site band of the second
 * pass mark, the two judges' switches, the ad translation's switch) so the browser tests can prove
 * the second AI's decision, the start's claim and the translated read end to end. It is data for a
 * throwaway backend and nothing else:
 *
 * - CF-LSEED-1: no file but `.github/workflows/local-backend-proof.yml` names the seed's folder
 *   (the helper that applies a file takes the path as its argument, db:proof and every other
 *   workflow never name it), and every file of the folder is named there, once.
 * - CF-LSEED-2: the hosted apply (`.github/workflows/apply-migrations.yml` and
 *   `scripts/ci/apply-migrations.ts`) reads `supabase/migrations` alone: no other path of
 *   `supabase/` and never the seed's folder.
 * - CF-LSEED-3: the seed's statements are the three shapes it needs and nothing wider: an UPDATE of
 *   the site's dial limits and seal (never a value, never a market's row), an UPDATE of the named
 *   switches, and its read-only proof; no other table, no INSERT, DELETE or DDL, no word list.
 * - CF-LSEED-4: the one step that applies the migrations applies it, after the ledger check, so it
 *   runs in every lane the migrations do; the only caller of `apply_lane_seed` besides its own
 *   definition.
 * - CF-LSEED-5: the self-test — planted readers, planted statements and a planted step order fail.
 */

const FOLDER = "supabase/lane-seed";
const READER = ".github/workflows/local-backend-proof.yml";
const HELPER = "scripts/ci/local-backend-db.sh";
const APPLY_WORKFLOW = ".github/workflows/apply-migrations.yml";
const APPLY_SCRIPT = "scripts/ci/apply-migrations.ts";
const SELF = "scripts/conformance/lane-seed.test.ts";
const SEED_STEP = "Start backend and apply all migrations";
const ROOT_FILES = [
  "package.json",
  "bunfig.toml",
  "playwright.config.ts",
  "playwright.nightly.config.ts",
  "vite.config.ts",
  "vitest.config.ts",
  "eslint.config.js",
  "tsconfig.json",
  "tsconfig.scripts.json",
];
const READ_EXT = ["yml", "yaml", "sh", "ts", "tsx", "mjs", "json", "toml", "sql"];
/** The tables the seed may name and the switches it may turn on: the gates the lane opens. */
const TABLES = new Set(["screening_dials", "ai_features"]);
const SWITCHES = /^(?:screening_(?:test_)?(?:first|second)|ad_translation)$/;

type Finding = { file: string; line: number; what: string };

/** The files the census reads, by root-relative path: the tree minus the seed's folder and this file. */
function treeFiles(): Map<string, string> {
  const files = new Map<string, string>();
  const roots = [".github", "scripts", "src", "e2e", "supabase"].filter((root) => existsSync(root));
  for (const file of walkFiles(roots, { ext: READ_EXT, skip: /supabase\/lane-seed/ }))
    if (file !== SELF) files.set(file, readFileSync(file, "utf8"));
  for (const file of ROOT_FILES) if (existsSync(file)) files.set(file, readFileSync(file, "utf8"));
  return files;
}

/** The seed files of the folder, by path. */
function seedFiles(): Map<string, string> {
  const files = new Map<string, string>();
  if (existsSync(FOLDER))
    for (const file of walkFiles([FOLDER], { ext: ["sql", "sh", "ts", "json", "txt", "md"] }))
      files.set(file, readFileSync(file, "utf8"));
  return files;
}

const lineOf = (text: string, at: number) => text.slice(0, at).split("\n").length;

/** CF-LSEED-1: every file but the reader that names the folder, and each seed the reader leaves unnamed. */
export function readerFindings(files: Map<string, string>, seeds: Map<string, string>): Finding[] {
  const findings: Finding[] = [];
  for (const [file, text] of files) {
    const at = text.indexOf(FOLDER);
    if (file !== READER && at >= 0)
      findings.push({ file, line: lineOf(text, at), what: `names ${FOLDER}; only ${READER} may` });
  }
  const reader = files.get(READER) ?? "";
  for (const seed of seeds.keys()) {
    const named = reader.split(seed).length - 1;
    if (!seed.endsWith(".sql"))
      findings.push({
        file: seed,
        line: 1,
        what: "the folder holds a file that is not a .sql seed",
      });
    else if (named !== 1)
      findings.push({
        file: seed,
        line: 1,
        what: `named ${named} times in ${READER}; each seed once`,
      });
  }
  return findings;
}

/** CF-LSEED-2: the hosted apply's two files, each path of `supabase/` they read. */
export function applyFindings(files: Map<string, string>): Finding[] {
  const findings: Finding[] = [];
  for (const file of [APPLY_WORKFLOW, APPLY_SCRIPT]) {
    const text = files.get(file);
    if (text === undefined) {
      findings.push({ file, line: 1, what: "is missing: the hosted apply's reader is unjudged" });
      continue;
    }
    const wide = /supabase\/(?!migrations\b)/.exec(text);
    if (wide)
      findings.push({
        file,
        line: lineOf(text, wide.index),
        what: "reads a path of supabase/ beyond migrations",
      });
    if (file === APPLY_SCRIPT && !text.includes("supabase/migrations"))
      findings.push({ file, line: 1, what: "no longer names supabase/migrations" });
  }
  return findings;
}

/** The statements of a seed outside its DO block, comments off, whitespace folded; and the block's text. */
function parts(text: string): { statements: string[]; blocks: string[] } {
  const bare = text.replace(/--[^\n]*/g, "");
  const blocks = [...bare.matchAll(/DO\s+\$proof\$[\s\S]*?END\s+\$proof\$\s*;/gi)].map((m) => m[0]);
  let rest = bare;
  for (const block of blocks) rest = rest.replace(block, "");
  const statements = rest
    .split(";")
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s !== "");
  return { statements, blocks };
}

const DIAL_UPDATE =
  /^update public\.screening_dials set (?:(?:floor|ceiling) = \d+|sealed = true)(?:, (?:(?:floor|ceiling) = \d+|sealed = true))* where dial = '[a-z_.]+' and country_code is null(?: and not sealed)?$/i;
const SWITCH_UPDATE =
  /^update public\.ai_features set enabled = true, off_reason = null, off_at = null where feature in \(('[a-z_]+')(?:, '[a-z_]+')*\)$/i;

/** CF-LSEED-3: each seed file's statements against the three shapes. */
export function seedFindings(seeds: Map<string, string>): Finding[] {
  const findings: Finding[] = [];
  for (const [file, text] of seeds) {
    if (!file.endsWith(".sql")) continue;
    const { statements, blocks } = parts(text);
    const bad = (what: string) => findings.push({ file, line: 1, what });
    for (const statement of statements) {
      const dial = DIAL_UPDATE.test(statement);
      const switches = SWITCH_UPDATE.exec(statement);
      if (!dial && switches === null) {
        bad(`a statement outside the two shapes: ${statement.slice(0, 80)}`);
        continue;
      }
      if (switches !== null)
        for (const name of statement.match(/'[a-z_]+'/g) ?? [])
          if (!SWITCHES.test(name.slice(1, -1)))
            bad(`turns on ${name}, which is not a gate the lane opens`);
    }
    for (const block of blocks)
      if (/\b(?:insert|update|delete|truncate|alter|create|drop|grant|revoke|copy)\b/i.test(block))
        bad("its proof block writes: it may only read and raise");
    if (blocks.length !== 1) bad(`holds ${blocks.length} proof blocks; one`);
    for (const table of text.replace(/--[^\n]*/g, "").matchAll(/\bpublic\.([a-z_]+)/g))
      if (!TABLES.has(table[1] ?? ""))
        bad(`names public.${table[1]}, outside ${[...TABLES].join(", ")}`);
  }
  return findings;
}

/** CF-LSEED-4: the apply's place — once, after the ledger check, in the step that applies the migrations; no other caller. */
export function stepFindings(files: Map<string, string>): Finding[] {
  const findings: Finding[] = [];
  const text = files.get(READER) ?? "";
  const steps = readWorkflow(READER, text).flatMap((job) => job.steps);
  const holders = steps.filter((step) => step.text.includes("apply_lane_seed"));
  const [holder] = holders;
  if (holders.length !== 1 || holder === undefined) {
    findings.push({
      file: READER,
      line: 1,
      what: `${holders.length} steps call apply_lane_seed; one`,
    });
  } else {
    const body = holder.text;
    if (!body.includes(SEED_STEP))
      findings.push({
        file: READER,
        line: holder.line,
        what: `the caller is not the "${SEED_STEP}" step`,
      });
    if (!body.includes("supabase migration up --local"))
      findings.push({
        file: READER,
        line: holder.line,
        what: "the step does not apply the migrations: a lane could apply them and skip the seed",
      });
    const calls = body.split("\n").flatMap((l, i) => (/^\s*apply_lane_seed\s/.test(l) ? [i] : []));
    const ledger = body.split("\n").findIndex((l) => /^\s*ledger_check\s/.test(l));
    if (calls.length !== 1)
      findings.push({
        file: READER,
        line: holder.line,
        what: `${calls.length} calls in the step; one`,
      });
    else if (ledger < 0 || (calls[0] ?? 0) < ledger)
      findings.push({
        file: READER,
        line: holder.line,
        what: "the seed applies before the ledger check",
      });
  }
  for (const [file, body] of files)
    if (file !== READER && file !== HELPER && /\bapply_lane_seed\b/.test(codeOf(body)))
      findings.push({
        file,
        line: lineOf(body, body.search(/\bapply_lane_seed\b/)),
        what: "calls apply_lane_seed; only the lane workflow may",
      });
  return findings;
}

describe("the lane seed reads only where a temporary backend is made (DEC-627)", () => {
  it(
    "CF-LSEED-1 no file but the lane workflow names the seed's folder, and each seed is named there once",
    () => {
      expect(report(readerFindings(treeFiles(), seedFiles()))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LSEED-2 the hosted apply reads supabase/migrations alone",
    () => {
      expect(report(applyFindings(treeFiles()))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-LSEED-3 the seed holds the two update shapes and its read-only proof, nothing wider", () => {
    const seeds = seedFiles();
    expect([...seeds.keys()], "the folder holds the seed").toContain(
      `${FOLDER}/screening-gates.sql`,
    );
    expect(report(seedFindings(seeds))).toBe("");
  });

  it(
    "CF-LSEED-4 the lane workflow applies it once, after the ledger check, in every lane",
    () => {
      expect(report(stepFindings(treeFiles()))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-LSEED-5 planted: another reader, a wide apply, a wider seed and a seed before the ledger fail; the real shapes pass", () => {
    const real = new Map([[`${FOLDER}/screening-gates.sql`, "-- a seed"]]);
    const workflow = (extra: string) =>
      `jobs:\n  lane:\n    steps:\n      - name: ${SEED_STEP}\n        run: |\n          supabase migration up --local\n${extra}`;
    const named = new Map([
      [
        READER,
        workflow(
          `          ledger_check a b\n          apply_lane_seed ${FOLDER}/screening-gates.sql`,
        ),
      ],
    ]);
    expect(readerFindings(named, real)).toEqual([]);
    // Another workflow, a script and a package script each naming the folder.
    for (const other of [".github/workflows/ci.yml", "scripts/db-proof.sh", "package.json"])
      expect(
        readerFindings(new Map([...named, [other, `run: cat ${FOLDER}/x.sql`]]), real),
        other,
      ).toHaveLength(1);
    // A seed the reader leaves unnamed, and one it names twice.
    expect(readerFindings(new Map([[READER, "jobs:\n"]]), real)).toHaveLength(1);
    const twice = `${FOLDER}/screening-gates.sql`;
    expect(readerFindings(new Map([[READER, `${twice} ${twice}`]]), real)).toHaveLength(1);
    // The hosted apply: a wider path of supabase/, and the seed's own folder.
    const clean = "git show c:supabase/migrations/f";
    expect(
      applyFindings(
        new Map([
          [APPLY_WORKFLOW, clean],
          [APPLY_SCRIPT, clean],
        ]),
      ),
    ).toEqual([]);
    expect(
      applyFindings(
        new Map([
          [APPLY_WORKFLOW, `${clean} supabase/`],
          [APPLY_SCRIPT, clean],
        ]),
      ),
    ).toHaveLength(1);
    expect(
      applyFindings(
        new Map([
          [APPLY_WORKFLOW, `${clean} ${FOLDER}/a.sql`],
          [APPLY_SCRIPT, clean],
        ]),
      ).length,
    ).toBeGreaterThan(0);
    expect(applyFindings(new Map([[APPLY_WORKFLOW, clean]]))).toHaveLength(1);
    // The seed's shapes: the real seed is judged by CF-LSEED-3; a planted one is held to the same.
    const seed = (body: string) =>
      new Map([[`${FOLDER}/a.sql`, `${body}\nDO $proof$ BEGIN RAISE EXCEPTION 'x'; END $proof$;`]]);
    const dial =
      "UPDATE public.screening_dials SET floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed;";
    const flags =
      "UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature IN ('screening_first', 'ad_translation');";
    expect(seedFindings(seed(`${dial}\n${flags}`))).toEqual([]);
    for (const wider of [
      "UPDATE public.screening_dials SET value = 0.5 WHERE dial = 'second.pass_mark' AND country_code IS NULL;",
      "UPDATE public.screening_dials SET sealed = true WHERE dial = 'second.pass_mark' AND country_code = 'ET';",
      "INSERT INTO public.screening_dials (dial) VALUES ('x');",
      "UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature IN ('photo_screen');",
      "UPDATE public.screening_words SET active = true WHERE true;",
      "DELETE FROM public.ai_features;",
    ])
      expect(seedFindings(seed(wider)).length, wider).toBeGreaterThan(0);
    expect(
      seedFindings(
        new Map([
          [
            `${FOLDER}/a.sql`,
            `${dial}\nDO $proof$ BEGIN UPDATE public.ai_features SET enabled = false; END $proof$;`,
          ],
        ]),
      ).length,
    ).toBeGreaterThan(0);
    // The step: before the ledger check, apart from the migrations' own step, and a second caller each fail.
    const at = (lines: string, own = "") =>
      new Map([
        [READER, workflow(lines)],
        ["scripts/db-proof.sh", own],
      ]);
    const apply = `          apply_lane_seed ${FOLDER}/screening-gates.sql`;
    expect(stepFindings(at(`          ledger_check a b\n${apply}`))).toEqual([]);
    expect(stepFindings(at(`${apply}\n          ledger_check a b`))).toHaveLength(1);
    expect(
      stepFindings(at(`          ledger_check a b\n${apply}`, "apply_lane_seed x")),
    ).toHaveLength(1);
    expect(stepFindings(at(`          ledger_check a b\n${apply}\n${apply}`))).toHaveLength(1);
    expect(stepFindings(new Map([[READER, workflow("          ledger_check a b")]]))).toHaveLength(
      1,
    );
    const apart = workflow(`          ledger_check a b\n${apply}`).replace(
      "          supabase migration up --local\n",
      "",
    );
    expect(stepFindings(new Map([[READER, apart]])).length).toBeGreaterThan(0);
  });
});
