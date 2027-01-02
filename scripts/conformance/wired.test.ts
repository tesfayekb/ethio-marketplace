import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, codeOf, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-563's class (Foundations turn 1, C3): a guard nothing runs is not a
 * guard. The domain — every scripts/check-*.{sh,ts,mjs}, every scripts/*.sh,
 * every scripts/*.ts exporting check(/inspect( and every
 * scripts/conformance/*.ts census (not a test, not the kit) — is each NAMED,
 * by basename, in a workflow step, a package.json script or a test under
 * scripts/ or src/. No allowlist: a script nothing runs is retired or wired,
 * never excused.
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The scripts that must have a caller, as root-relative paths. */
export function wiredDomain(root = ROOT): string[] {
  const scripts = join(root, "scripts");
  const domain: string[] = [];
  for (const file of walkFiles([scripts], { ext: ["sh", "ts", "mjs"] })) {
    const name = basename(file);
    const rel = relative(root, file).split("\\").join("/");
    // INC-1466 — a test file's caller is the unit suite: no `*.test.ts` joins the domain, so a
    // `check-*.test.ts` can never pass by naming itself.
    if (name.endsWith(".test.ts")) continue;
    if (name.startsWith("check-") || name.endsWith(".sh")) {
      domain.push(rel);
      continue;
    }
    if (rel.startsWith("scripts/conformance/")) {
      if (name !== "kit.ts") domain.push(rel);
      continue;
    }
    if (
      name.endsWith(".ts") &&
      rel.split("/").length === 2 &&
      /export\s+(?:async\s+)?function\s+(?:check|inspect)\s*\(/.test(
        codeOf(readFileSync(file, "utf8")),
      )
    )
      domain.push(rel);
  }
  return domain.sort();
}

/** Every text a caller can name a script in: workflows, package.json scripts, tests. */
export function callerText(root = ROOT): string {
  return [...callerFiles(root).values()].join("\n");
}

/** The caller texts by their root-relative path (`package.json#scripts` for the scripts). */
export function callerFiles(root = ROOT): Map<string, string> {
  const parts = new Map<string, string>();
  const rel = (file: string) => relative(root, file).split("\\").join("/");
  for (const file of walkFiles([join(root, ".github", "workflows")], { ext: ["yml"] }))
    parts.set(rel(file), readFileSync(file, "utf8"));
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
    scripts?: Record<string, string>;
  };
  parts.set("package.json#scripts", Object.values(pkg.scripts ?? {}).join("\n"));
  for (const rootDir of ["scripts", "src"]) {
    for (const file of walkFiles([join(root, rootDir)], { ext: ["ts", "tsx"] })) {
      if (/\.test\.tsx?$/.test(file)) parts.set(rel(file), readFileSync(file, "utf8"));
    }
  }
  return parts;
}

/**
 * The domain scripts no caller names (matched by basename without extension). Given the callers by
 * path, a `check-*` script's own test (`<stem>.test.ts`) is no caller of it (INC-1466): a check is
 * run by a workflow, a package script or another test. Every other script keeps its own test.
 */
export function missingCallers(domain: string[], callers: string | Map<string, string>): string[] {
  return domain.filter((path) => {
    const stem = basename(path).replace(/\.(?:sh|ts|mjs)$/, "");
    if (typeof callers === "string") return !callers.includes(stem);
    const own = stem.startsWith("check-") ? `${stem}.test.ts` : null;
    return ![...callers].some(([file, text]) => basename(file) !== own && text.includes(stem));
  });
}

const MJS_IMPORT =
  /^import\s+(?:type\s+)?(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\}|\*\s+as\s+\w+)?\s*from\s*["']([^"']+\.mjs)["']/gm;
const DECLARED =
  /\bexport\s+(?:declare\s+)?(?:const|let|var|function|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g;

/** The names a declaration file exports: its declarations, `export { … }` lists and default. */
export function declaredNames(source: string): Set<string> {
  const names = new Set([...source.matchAll(DECLARED)].map((m) => m[1]));
  for (const list of source.matchAll(/\bexport\s*\{([^}]*)\}/g))
    for (const item of list[1].split(",")) {
      const name = item
        .trim()
        .split(/\s+as\s+/)
        .pop();
      if (name) names.add(name);
    }
  if (/\bexport\s+default\b/.test(source)) names.add("default");
  return names;
}

/**
 * Housekeeping turn 3b (ruling 1, Q4) — every `.mjs` a scripts/ TypeScript file imports has a
 * `.d.mts` beside it exporting each imported name: judged here, and by `tsc` through the scripts
 * project (CF-TSC-1). `files` maps a root-relative path to its text.
 */
export function undeclaredMjsImports(files: Map<string, string>): string[] {
  const findings: string[] = [];
  for (const [file, text] of files) {
    if (!/^scripts\/.*\.tsx?$/.test(file)) continue;
    for (const m of text.matchAll(MJS_IMPORT)) {
      const spec = m[3];
      if (!spec.startsWith(".")) continue;
      const declaration = join(dirname(file), spec.replace(/\.mjs$/, ".d.mts"))
        .split("\\")
        .join("/");
      const source = files.get(declaration);
      if (source === undefined) {
        findings.push(`${file} imports ${spec}: no ${declaration}`);
        continue;
      }
      const exported = declaredNames(source);
      const wanted = (m[2] ?? "")
        .split(",")
        .map(
          (item) =>
            item
              .trim()
              .replace(/^type\s+/, "")
              .split(/\s+as\s+/)[0],
        )
        .filter((name) => name !== "");
      if (m[1]) wanted.push("default");
      for (const name of wanted)
        if (!exported.has(name)) findings.push(`${file} imports ${name}: ${declaration} lacks it`);
    }
  }
  return findings.sort();
}

/** Every module specifier a TypeScript text imports or re-exports, dynamic imports included. */
export function importsOf(text: string): string[] {
  return ts.preProcessFile(text, true, true).importedFiles.map((f) => f.fileName);
}

/**
 * Housekeeping turn 3c (ruling 2) — the files whose imports reach `.claude/`: each file with a
 * relative import that resolves under `.claude/`, then every file importing one of those, until
 * none joins. `imports` maps a root-relative path to its specifiers.
 */
export function kitReach(imports: Map<string, string[]>): string[] {
  const target = (file: string, spec: string) =>
    spec.startsWith(".") ? join(dirname(file), spec).split("\\").join("/") : null;
  const reach = new Set<string>();
  for (const [file, specs] of imports)
    if (specs.some((spec) => target(file, spec)?.startsWith(".claude/"))) reach.add(file);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [file, specs] of imports) {
      if (reach.has(file)) continue;
      const hit = specs.some((spec) => {
        const path = target(file, spec);
        if (path === null) return false;
        const bare = path.replace(/\.[cm]?[jt]sx?$/, "");
        return [path, `${bare}.ts`, `${bare}.tsx`, `${bare}/index.ts`].some((p) => reach.has(p));
      });
      if (hit) {
        reach.add(file);
        grew = true;
      }
    }
  }
  return [...reach].sort();
}

/** The scripts project's `include` lines (housekeeping turn 3c). */
export const SCRIPTS_PROJECT_INCLUDE = [
  "scripts/**/*.ts",
  "playwright.nightly.config.ts",
  "vitest.config.ts",
];

/**
 * CF-TSC-1 — the `typecheck` script runs the root project and the scripts project; the scripts
 * project extends the root, includes every script and the two root configs, and excludes exactly
 * the files whose imports reach `.claude/` (`reach`, from kitReach).
 */
export function typecheckReachProblems(
  typecheck: string,
  configText: string,
  reach: string[],
): string[] {
  const problems: string[] = [];
  if (!/\btsc --noEmit(?! -p)/.test(typecheck))
    problems.push("`typecheck` does not run the root project");
  if (!/\btsc --noEmit -p tsconfig\.scripts\.json\b/.test(typecheck))
    problems.push("`typecheck` does not run tsconfig.scripts.json");
  const parsed = ts.parseConfigFileTextToJson("tsconfig.scripts.json", configText);
  const config: unknown = parsed.config;
  if (parsed.error !== undefined || typeof config !== "object" || config === null)
    return [...problems, "tsconfig.scripts.json cannot be read"];
  const list = (key: string): string[] => {
    const value: unknown = key in config ? Reflect.get(config, key) : [];
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  };
  if (Reflect.get(config, "extends") !== "./tsconfig.json")
    problems.push("tsconfig.scripts.json does not extend ./tsconfig.json");
  const include = list("include");
  for (const line of SCRIPTS_PROJECT_INCLUDE)
    if (!include.includes(line)) problems.push(`include lacks ${line}`);
  const exclude = list("exclude");
  for (const file of reach)
    if (!exclude.includes(file)) problems.push(`exclude lacks ${file}, which reaches .claude/`);
  for (const file of exclude)
    if (!reach.includes(file)) problems.push(`exclude names ${file}, which reaches no .claude/`);
  return problems;
}

describe("every guard script is wired to a caller (INC-563)", () => {
  it("CF-WIRED-1 the domain is each named by a workflow, a package.json script or a test", () => {
    const domain = wiredDomain();
    const missing = missingCallers(domain, callerFiles());
    console.log(`[wired] domain: ${domain.length} scripts, missing: ${missing.length}`);
    expect(domain.length).toBeGreaterThanOrEqual(20);
    expect(missing).toEqual([]);
    // DEC-310: smoke runs the lint with the catalogue; migration guard calls the same parser.
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "bun scripts/security-lints.ts --tsv",
    );
    // Cursor bundle 7a (DEC-472, CF-ADVISOR-1): the smoke lane judges the platform's performance
    // lints through scripts/ci/advisor-lints.ts, whose test is scripts/ci/advisor-lints.test.ts.
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "bun scripts/ci/advisor-lints.ts",
    );
    expect(readFileSync(join(ROOT, "scripts/check-migrations.sh"), "utf8")).toContain(
      'public-surface.ts" --migration',
    );
    // INC-1089, INC-1202, INC-1207: the migration guard runs the reader's spanning-literal,
    // raw-md5 (the carrier law: a body's md5 compared with a literal removes chr(13)) and random-text censuses and its proof rules (migration-guards.ts), one reader for all.
    const migrationGuard = readFileSync(join(ROOT, "scripts/check-migrations.sh"), "utf8");
    expect(migrationGuard).toContain(
      'MIGRATION_READER="${MIGRATION_READER:-$SCRIPT_DIR/conformance/migration-reader.ts}"',
    );
    for (const mode of [
      "--spanning",
      "--random-text",
      "--raw-md5",
      "--json-casts",
      "--raw-searches",
      "--explain-text",
      "--marks",
      "--table-creates",
      "--real-rows",
      "--real-picks",
      "--real-row-split",
    ])
      expect(migrationGuard).toContain(`bun "$MIGRATION_READER" ${mode}`);
    expect(migrationGuard).not.toMatch(/\bperl\b/);
    expect(readFileSync(join(ROOT, "scripts/conformance/migration-reader.ts"), "utf8")).toContain(
      'await import("./migration-guards")',
    );
    // INC-1599: the lock order's child half (MGR-29 to MGR-31) reads the tree's own child tables of an ad
    // (adChildTablesOf) in the --real-rows mode the loop above holds in scripts/check-migrations.sh.
    expect(readFileSync(join(ROOT, "scripts/conformance/migration-guards.ts"), "utf8")).toContain(
      "adChildTablesOf(whole)",
    );
    expect(readFileSync(join(ROOT, "scripts/security-lints.ts"), "utf8")).toContain(
      'from "./public-surface"',
    );
    // route-client.test.ts RCG-1…3 is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "vitest.config.ts"), "utf8")).toContain("scripts/**/*.test.ts");
    expect(readFileSync(join(ROOT, "scripts/conformance/route-client.test.ts"), "utf8")).toContain(
      "RCG-3",
    );
    // route-client.test.ts CF-MOCK-1 (cursor-bundle-8c-2b, INC-1313): no test mocks the route client without
    // its own exports, planted on use-feed.test.ts's base mock; discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/route-client.test.ts"), "utf8")).toContain(
      "CF-MOCK-1",
    );
    // failure-notice.census.test.ts FNC-4 (cursor-bundle-8c-2b, INC-1338): the failure-notice census judges
    // each branch, planted on the place step's two branches at 3c9086dc0; src/** tests run by test:unit.
    expect(
      readFileSync(join(ROOT, "src/components/shell/failure-notice.census.test.ts"), "utf8"),
    ).toContain("FNC-4");
    // door-words.test.ts DOORS-23 (cursor-bundle-8c-2b, INC-1339): a gone code (status 404) is never left to
    // a family's generic, planted on Save's family at 3c9086dc0; discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/door-words.test.ts"), "utf8")).toContain(
      "DOORS-23",
    );
    // call-deadline.test.ts CF-DEADLINE-1…4 (cursor bundle 7b, DEC-477) runs the deadline census over
    // src/ against call-deadline-allowlist.txt; discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/call-deadline.test.ts"), "utf8")).toContain(
      "CF-DEADLINE-4",
    );
    // query-retry.test.ts CF-RETRY-1…3 (cursor bundle 7b, INC-1288) is discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/query-retry.test.ts"), "utf8")).toContain(
      "CF-RETRY-3",
    );
    // route-status.test.ts CF-ROUTE-STATUS-0…2 (cursor bundle 7b, INC-1296) is discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/route-status.test.ts"), "utf8")).toContain(
      "CF-ROUTE-STATUS-2",
    );
    // sitemap-cache.test.ts CF-SITEMAP-CACHE-1…2 (cursor bundle C4, INC-1392) is discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/sitemap-cache.test.ts"), "utf8")).toContain(
      "CF-SITEMAP-CACHE-2",
    );
    // answer-shapes.test.ts CF-BOOL-1…3 (cursor bundle C11, INC-1383) reads every file under src/ for a
    // database answer coerced to a boolean or a number with no shape check, against
    // answer-shapes-allowlist.txt; discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/answer-shapes.test.ts"), "utf8")).toContain(
      "CF-BOOL-2",
    );
    // failure-crawl.test.ts CF-CRAWL-1 CFC-1…5 (cursor bundle 8a, DEC-459 c) runs failure-crawl.ts's
    // page-coverage census against scripts/conformance/failure-crawl-allowlist.txt; discovered by
    // the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/failure-crawl.test.ts"), "utf8")).toContain(
      "CFC-5",
    );
    // user-facing.test.ts CF-UF-1…6 (cursor bundle 8c-1, INC-1278, DEC-493, DEC-948) reads the user-facing list
    // and its allowlist against the tests' titles and the page routes; discovered by the same glob.
    expect(readFileSync(join(ROOT, "scripts/conformance/user-facing.test.ts"), "utf8")).toContain(
      "CF-UF-6",
    );
    // changed-tests.test.ts CF-ALONE-1…3 (cursor bundle 8a, INC-1306) proves the selection of
    // changed-tests.ts, which the component job's "Changed test files, each alone" step runs.
    expect(readFileSync(join(ROOT, "scripts/conformance/changed-tests.test.ts"), "utf8")).toContain(
      "CF-ALONE-3",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "bun scripts/conformance/changed-tests.ts run",
    );
    expect(readFileSync(join(ROOT, "src/server/ai/gateway.census.test.ts"), "utf8")).toContain(
      "GWC-5",
    );
    // job-core.census.test.ts JCC-1…2 (Stage 2 b8, INC-1574; named here by b9, INC-1583) judges every
    // caller of the job core's lease, its release and the run's heartbeat; src/** tests run by test:unit.
    expect(readFileSync(join(ROOT, "src/server/jobs/job-core.census.test.ts"), "utf8")).toContain(
      "JCC-2",
    );
    // notice-events.test.ts CF-NTC-1…4 (Stage 2 b10, DEC-490) holds every notice to the one emit function,
    // the screening audit actions to their list and the client's event list to the events file; it is
    // discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/notice-events.test.ts"), "utf8")).toContain(
      "CF-NTC-4",
    );
    // The census's allowance sits with the other conformance lists, scripts/conformance/
    // notice-events-allowlist.txt (S1187, Stage 2 b12 A1): its reader names it, so a Lovable lane
    // can retire a line of it (DEC-396).
    expect(readFileSync(join(ROOT, "scripts/conformance/notice-events.ts"), "utf8")).toContain(
      "scripts/conformance/notice-events-allowlist.txt",
    );
    // mail-sender.test.ts CF-NSEND-1…4 (Stage 3 a2, DEC-656) holds the notice sender to its one adapter,
    // its one caller for each service-only door, its one renderer and its no-address rule; it is
    // discovered by test:unit's scripts/**/*.test.ts and its reader is mail-sender.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/mail-sender.test.ts"), "utf8")).toContain(
      "CF-NSEND-4",
    );
    // look-values.test.ts CF-LOOK-1…2 (turn SAGE-S0) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/look-values.test.ts"), "utf8")).toContain(
      "CF-LOOK-2",
    );
    // budget-band.test.ts NB-1…5 (turn A, DEC-296) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/budget-band.test.ts"), "utf8")).toContain(
      "NB-5",
    );
    // import-cycles.test.ts CF-CYCLE-1…2 (the tests and CI turn 2, INC-1193) is discovered by
    // test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/import-cycles.test.ts"), "utf8")).toContain(
      "CF-CYCLE-2",
    );
    // DEC-413: the Lovable branch guard runs in its own workflow, judged from the base
    // (lovable-branch-guard.test.ts CF-LVB-10 holds its shape), and nowhere else.
    expect(
      readFileSync(join(ROOT, ".github/workflows/lovable-branch-guard.yml"), "utf8"),
    ).toContain("| bash scripts/ci/lovable-branch-guard.sh");
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).not.toContain(
      "lovable-branch-guard.sh",
    );
    // CF-LVB-23 and 24 (cursor bundle 8c-1, INC-1332): the ceiling exception's empty line beside a new
    // route line, judged on pull request #119's captured patch and on the refused forms.
    const lovableGuardTests = readFileSync(
      join(ROOT, "scripts/ci/lovable-branch-guard.test.ts"),
      "utf8",
    );
    expect(lovableGuardTests).toContain("CF-LVB-23");
    expect(lovableGuardTests).toContain("CF-LVB-24");
    // CF-LVB-26 (cursor bundle C4, INC-1398 and INC-1372): the rulebooks, the server's entry, the staff
    // gate and a server route outside api/ refuse.
    expect(lovableGuardTests).toContain("CF-LVB-26");
    // ai-providers.test.ts CF-AIP-1…3 and seller-roles.test.ts CF-SUR-1, 2 (cursor-stage2-scr) are
    // discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/ai-providers.test.ts"), "utf8")).toContain(
      "CF-AIP-3",
    );
    expect(readFileSync(join(ROOT, "scripts/conformance/seller-roles.test.ts"), "utf8")).toContain(
      "CF-SUR-2",
    );
    // e2e-ai-keys.test.ts CF-E2E-AI-1, 2 and e2e-scratch-removal.test.ts CF-E2E-FINALLY-1, 2 (cursor
    // bundle C4, INC-1369 and INC-1367) are discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-ai-keys.test.ts"), "utf8")).toContain(
      "CF-E2E-AI-2",
    );
    expect(
      readFileSync(join(ROOT, "scripts/conformance/e2e-scratch-removal.test.ts"), "utf8"),
    ).toContain("CF-E2E-FINALLY-2");
    // e2e-spec-size.test.ts CF-E2E-SIZE-1 to 4 (cursor bundle C4, INC-1364; cursor stage 2 b12,
    // INC-1564) likewise; its limit is read from rule 20's sentence and its ceilings only fall.
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-spec-size.test.ts"), "utf8")).toContain(
      "CF-E2E-SIZE-4",
    );
    // e2e-menu-rows.test.ts CF-MENUROW-1, 2 (cursor stage 2 b12, INC-1503) likewise; the one reader
    // of an admin section's menu row is adminMenuRow (e2e/helpers/ui.ts).
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-menu-rows.test.ts"), "utf8")).toContain(
      "CF-MENUROW-2",
    );
    // e2e-branches.test.ts CF-BRANCH-1, 2 (cursor stage 2 b12, INC-1512) likewise; a matcher that
    // judges a conditional sits in a test that records its branch.
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-branches.test.ts"), "utf8")).toContain(
      "CF-BRANCH-2",
    );
    // lane-seed.test.ts CF-LSEED-1 to 5 (cursor stage 2 b12, DEC-627) likewise; the lane seed's
    // folder is named by the lane workflow alone and the hosted apply reads supabase/migrations only.
    expect(readFileSync(join(ROOT, "scripts/conformance/lane-seed.test.ts"), "utf8")).toContain(
      "CF-LSEED-5",
    );
    // e2e-codes.test.ts CF-E2E-CODE-1, 2 (cursor stage 2 b13, INC-1588) likewise; a code a spec
    // gives to a scratch row's writer is drawn by the helpers, never typed, with no allowlist.
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-codes.test.ts"), "utf8")).toContain(
      "CF-E2E-CODE-2",
    );
    // e2e-reads.test.ts CF-E2E-READ-1, 2 (cursor stage 2 b16, INC-1608) likewise; a control's state
    // is sampled only after the wait for the read that decides it, named on the statement before.
    expect(readFileSync(join(ROOT, "scripts/conformance/e2e-reads.test.ts"), "utf8")).toContain(
      "CF-E2E-READ-2",
    );
    // ACT-023: the min-width guard (run by shell-guards.test.ts GW-2, GW-4) reads each minWidth
    // through scripts/datatable-minwidth.ts.
    expect(readFileSync(join(ROOT, "scripts/check-datatable-minwidth.sh"), "utf8")).toContain(
      'bun "$SCRIPT_DIR/datatable-minwidth.ts"',
    );
    expect(readFileSync(join(ROOT, "scripts/shell-guards.test.ts"), "utf8")).toContain("GW-4");
    // dialogs.test.ts CF-DIALOG-1 DG-1…6 (turn S6-1) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/dialogs.test.ts"), "utf8")).toContain(
      "DG-6",
    );
    // card-tiers.test.ts CF-TIER-1…3 (turn SAGE-S4) is discovered by test:unit's scripts/**/*.test.ts;
    // its build judge (route-budgets.mjs tierFlagViolations) runs in check-bundle-size.mjs.
    expect(readFileSync(join(ROOT, "scripts/conformance/card-tiers.test.ts"), "utf8")).toContain(
      "CF-TIER-3",
    );
    expect(readFileSync(join(ROOT, "scripts/check-bundle-size.mjs"), "utf8")).toContain(
      "tierFlagViolations(",
    );
    // bundle-closure.test.ts BC-14…15 (housekeeping turn 1b, DEC-362) is discovered by test:unit's
    // scripts/**/*.test.ts; its two judges (ENTRY_CLOSURE and the shared-shell module census) run in
    // the budget step, check-bundle-size.mjs.
    expect(readFileSync(join(ROOT, "scripts/bundle-closure.test.ts"), "utf8")).toContain("BC-15");
    const budgetStep = readFileSync(join(ROOT, "scripts/check-bundle-size.mjs"), "utf8");
    expect(budgetStep).toContain("closureListViolations(");
    expect(budgetStep).toContain("moduleCensus(");
    // BC-16 (housekeeping turn 4, INC-1042): the entry carries no admin module but the allowlisted
    // ones — proven in bundle-closure.test.ts, judged on the build in the budget step.
    expect(readFileSync(join(ROOT, "scripts/bundle-closure.test.ts"), "utf8")).toContain("BC-16");
    expect(budgetStep).toContain("entryAdminViolations(");
    expect(budgetStep).toContain('"scripts/conformance/entry-admin-allowlist.txt"');
    // stale-reload.test.ts CF-STALE-1…2 (the app-fixes turn, part B, INC-1128) is discovered by
    // test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/stale-reload.test.ts"), "utf8")).toContain(
      "CF-STALE-2",
    );
    // unused-deps.test.ts CF-DEPS-1…3 (cursor bundle C3b part B, DEC-532) is discovered by
    // test:unit's scripts/**/*.test.ts; its allowlist is unused-deps-allowlist.txt.
    expect(readFileSync(join(ROOT, "scripts/conformance/unused-deps.test.ts"), "utf8")).toContain(
      "CF-DEPS-3",
    );
    // vendor-seams.test.ts VS-1…3 is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/vendor-seams.test.ts"), "utf8")).toContain(
      "VS-3",
    );
    // check-doors.test.ts CF-DOORS DOORS-1…6 (F1-1, DEC-333; DOORS-5 INC-1070; DOORS-6 INC-1072) is discovered by
    // test:unit's scripts/**/*.test.ts; check-doors.ts itself runs in ci.yml (self-test + static)
    // and local-backend-proof.yml (--live, DEC-334) with the query of scripts/doors/live-query.sql.
    // DOORS-11 (F1-6a ruling 1, Part A): scripts/doors/step-ups.ts is read by check-doors.ts in both
    // modes (`opt-out-over-step-up`).
    const doorsTests = readFileSync(join(ROOT, "scripts/doors/check-doors.test.ts"), "utf8");
    expect(doorsTests).toContain("DOORS-4");
    expect(doorsTests).toContain("DOORS-5");
    expect(doorsTests).toContain("DOORS-6");
    expect(doorsTests).toContain("DOORS-11");
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      "stepUps: declaredStepUps(root)",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "bun scripts/doors/check-doors.ts",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "check-doors.ts --live",
    );
    // DOORS-16 / DOORS-17 (cursor-bundle-1 item 6, INC-1166): the open read rules' file, judged by
    // check-doors.ts in both modes (open-rules.ts through judge.ts); the smoke lane hands its live half the
    // grants query of scripts/doors/live-open-rules.sql, printed by `--live-open-rules-query`.
    expect(doorsTests).toContain("DOORS-16");
    expect(doorsTests).toContain("DOORS-17");
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      "openRules: declaredOpenRulesFile(root",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "check-doors.ts --live-open-rules-query",
    );
    // DOORS-21 (cursor-bundle-5, ACT-032): the live role rules (pg_policies), judged by check-doors.ts against
    // scripts/doors/staff-rules.txt; the smoke lane hands its live half the query of scripts/doors/live-staff-rules.sql,
    // printed by `--live-staff-rules-query`.
    expect(doorsTests).toContain("DOORS-21");
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      "liveStaffRulesFile(root, staffRulesTsv)",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "check-doors.ts --live-staff-rules-query",
    );
    // CF-REGISTER-1…5 and DOORS-1 (cursor bundle C9, DEC-538, INC-1424): the permission register,
    // scripts/doors/permission-register.txt, judged by permission-register.ts (its kinds joined to
    // FINDING_KINDS in judge.ts) through check-doors.ts in its static mode on every push — the same
    // chain walk as calleeReach (chain.ts) — its fixtures planted by register-plants.ts.
    expect(readFileSync(join(ROOT, "scripts/doors/permission-register.test.ts"), "utf8")).toContain(
      "CF-REGISTER-5",
    );
    expect(readFileSync(join(ROOT, "scripts/doors/judge.ts"), "utf8")).toContain(
      "...REGISTER_KINDS",
    );
    expect(readFileSync(join(ROOT, "scripts/doors/judge.ts"), "utf8")).toContain(
      "registerFindings(evidence.permissionRegister",
    );
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      "permissionRegister: declaredRegisterEvidence(root)",
    );
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      "plantedRegisterCases",
    );
    // DOORS-18 (cursor-bundle-2, DEC-423): the list rule's guard — `filter-off-helper`, judged by
    // check-doors.ts in both modes (the arguments' names come from the static declaration and from the
    // live definition), so a country or category argument is read through door_filter_countries /
    // door_filter_categories or stands on a line of a file of scripts/doors/allowances/ (INC-1754,
    // DOORS-29: one list over the folder).
    expect(doorsTests).toContain("DOORS-18");
    expect(doorsTests).toContain("DOORS-29");
    expect(readFileSync(join(ROOT, "scripts/doors/check-doors.ts"), "utf8")).toContain(
      '"doors", "allowances"',
    );
    expect(readFileSync(join(ROOT, "scripts/doors/judge.ts"), "utf8")).toContain(
      '"filter-off-helper"',
    );
    // seller-names.ts (DEC-359) is the seller-name law: seller-names.test.ts SPA-10a…10d runs its
    // file half; the smoke lane runs its live half after the door guard.
    expect(readFileSync(join(ROOT, "scripts/conformance/seller-names.test.ts"), "utf8")).toContain(
      "SPA-10d",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "bun scripts/conformance/seller-names.ts --live ",
    );
    // proof-readers.test.ts CF-PROOF-1 PRF-1…4 and CF-PROOF-2 PRF-5 (turn P-2 (a), INC-1052, DEC-341, INC-1054) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/proof-readers.test.ts"), "utf8")).toContain(
      "PRF-5",
    );
    // sql-writes.test.ts CF-SQL-1 SQW-1…3 (turn P-2 (a), INC-1055) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/sql-writes.test.ts"), "utf8")).toContain(
      "SQW-3",
    );
    // status-map.test.ts CF-STATUS-1 STM-1…3 (turn P-2 (a), INC-1057) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/status-map.test.ts"), "utf8")).toContain(
      "STM-3",
    );
    // listing-seed.test.ts CF-SEED-1 CFS-1…4 (turn P-2 (a), rulings 13 and 14, D318, INC-1061) is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/listing-seed.test.ts"), "utf8")).toContain(
      "CFS-4",
    );
    // door-answers.test.ts CF-DOOR-1 CFD-1…3 (turn P-2 (a), ruling 14, INC-1062) runs door-answers.ts's census;
    // it is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/door-answers.test.ts"), "utf8")).toContain(
      "CFD-3",
    );
    // door-words.test.ts DW-1…7 (cursor bundle 7c, INC-1280) runs door-words.ts's census;
    // it is discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/door-words.test.ts"), "utf8")).toContain(
      "DW-7",
    );
    // check-browse-imports.test.ts BPG-1…4 (cursor bundle 7c, ruling 2) runs the browse-path guard on
    // planted trees; it is discovered by test:unit's scripts/**/*.test.ts (the guard itself runs in ci.yml).
    expect(readFileSync(join(ROOT, "scripts/check-browse-imports.test.ts"), "utf8")).toContain(
      "BPG-4",
    );
    // door-permissions.test.ts DPM-1…5 (cursor bundle 7c Part 3, INC-1281; its floor, cursor bundle 8a,
    // INC-1308) runs door-permissions.ts's census; it is discovered by test:unit's scripts/**/*.test.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/door-permissions.test.ts"), "utf8"),
    ).toContain("DPM-5");
    // switch-doors.test.ts SWD-1…5 (cursor-bundle-8c-3b, INC-1310, DEC-507) runs switch-doors.ts's census
    // against switch-doors-allowlist.txt; permission-readers.test.ts PRD-1…3 (INC-1345, DEC-506) judges every
    // reader of usePermissions; both are discovered by test:unit's scripts/**/*.test.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/switch-doors.test.ts"), "utf8")).toContain(
      "SWD-5",
    );
    expect(
      readFileSync(join(ROOT, "scripts/conformance/permission-readers.test.ts"), "utf8"),
    ).toContain("PRD-3");
    // failure-reason-reads.test.ts CF-FRR-1…4 (cursor-bundle-8c-3c, INC-1360) runs failure-reason-reads.ts's
    // census against failure-reason-reads-allowlist.txt; it is discovered by test:unit's scripts/**/*.test.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/failure-reason-reads.test.ts"), "utf8"),
    ).toContain("CF-FRR-4");
    // listing-designation.test.ts CF-TIER-5 DSG-1…3 (turn P-2 (a), ruling 14) runs listing-designation.ts's census;
    // it is discovered by test:unit's scripts/**/*.test.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/listing-designation.test.ts"), "utf8"),
    ).toContain("DSG-3");
    // listing-levels.test.ts CF-LEVEL-1 CFL-1…3 (turn P-1b, D290) is discovered by test:unit's scripts/**/*.test.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/listing-levels.test.ts"), "utf8"),
    ).toContain("CFL-3");
    // admin-guides.test.ts CF-GUIDE-1 CFG-1…3 (turn P-1c, D313) is discovered by test:unit's
    // scripts/**/*.test.ts; admin-tables.test.ts TBL-4/TBL-6 read its allowlist for T10.
    expect(readFileSync(join(ROOT, "scripts/conformance/admin-guides.test.ts"), "utf8")).toContain(
      "CFG-3",
    );
    expect(readFileSync(join(ROOT, "scripts/admin-tables.test.ts"), "utf8")).toContain(
      "admin-guides-allowlist.txt",
    );
    // desk-writer.test.ts CF-DWR-1…4 (cursor-stage3-x4, contract 10) is discovered by test:unit's
    // scripts/**/*.test.ts; its censuses are desk-writer.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/desk-writer.test.ts"), "utf8")).toContain(
      "CF-DWR-4",
    );
    // account-stops.test.ts CF-STOP-1…6 (cursor-s2f1, contracts 10 to 17) is discovered by test:unit's
    // scripts/**/*.test.ts; its census is account-stops.ts.
    expect(readFileSync(join(ROOT, "scripts/conformance/account-stops.test.ts"), "utf8")).toContain(
      "CF-STOP-6",
    );
    // visitor-keys.test.ts VKC-1…4 (Stage 5 R5T, INC-2049) is discovered by test:unit's
    // scripts/**/*.test.ts; its census is in the file itself.
    expect(readFileSync(join(ROOT, "scripts/conformance/visitor-keys.test.ts"), "utf8")).toContain(
      "VKC-4",
    );
    // address-requests.test.ts CF-ADDR-1…3 (cursor-stage3-x4, INC-1768) is discovered by test:unit's
    // scripts/**/*.test.ts; its census is address-requests.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/address-requests.test.ts"), "utf8"),
    ).toContain("CF-ADDR-3");
    // locale-imports.test.ts CF-LOC-1 CFLI-1…4 (turn P-1c (d), roadmap line 7's fold) is discovered
    // by test:unit's scripts/**/*.test.ts; its census is locale-imports.ts.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/locale-imports.test.ts"), "utf8"),
    ).toContain("CFLI-4");
    // briefs.test.ts CF-BRIEF-1…4 (housekeeping turn 1, DEC-361) and CF-BRIEF-11…15 (housekeeping
    // turn 2) is discovered by test:unit's scripts/**/*.test.ts; it reads the brief roadmap line 3
    // names and that brief's rulings, and its self-test CF-BRIEF-14 runs scripts/brief/go-laws.ts's
    // every law and spawns scripts/brief/check-go.ts (the supervisor's pre-send run) on planted GOs.
    const briefLaws = readFileSync(join(ROOT, "scripts/conformance/briefs.test.ts"), "utf8");
    expect(briefLaws).toContain("CF-BRIEF-4");
    expect(briefLaws).toContain("CF-BRIEF-14");
    expect(briefLaws).toContain("CF-BRIEF-15");
    expect(briefLaws).toContain("CF-BRIEF-18");
    expect(briefLaws).toContain("CF-BRIEF-19");
    expect(briefLaws).toContain("CF-BRIEF-20");
    expect(briefLaws).toContain("CF-BRIEF-21");
    // CF-BRIEF-22 → 24 (cursor bundle 6, decisions 2, 12 and 17): the gate-reach and user-cases census
    // items and a guard's path, each planted in briefs.test.ts and run by check-go.ts.
    expect(briefLaws).toContain("CF-BRIEF-22 (BRIEF-22)");
    expect(briefLaws).toContain("CF-BRIEF-23 (BRIEF-23)");
    expect(briefLaws).toContain("CF-BRIEF-24 (BRIEF-24)");
    // CF-BRIEF-25 and 26 (cursor bundle 8c-1: S822, S817) and the census item `whole-app-calls`
    // (S820, S821, read by CF-BRIEF-15): each planted in briefs.test.ts and run by check-go.ts.
    expect(briefLaws).toContain("CF-BRIEF-25 (S822)");
    expect(briefLaws).toContain("CF-BRIEF-26 (S817)");
    expect(briefLaws).toContain("`whole-app-calls`");
    // CF-BRIEF-29 (cursor stage 2 B4, Part G; S1072) and the census item `seeded-gates`: planted in briefs.test.ts, run by check-go.ts through textFindings.
    expect(briefLaws).toContain("CF-BRIEF-29 (cursor stage 2 B4 G; S1072)");
    expect(briefLaws).toContain('"scripts/brief/check-go.ts"');
    expect(briefLaws).toContain('from "../brief/go-laws"');
    // e2e-helpers.test.ts CF-HELPERS-1…3 (housekeeping turn 2, INC-1065), CF-HELPERS-5…7
    // (housekeeping turn 3b: the settled-language attribute, the scratch-prefix list, matcher) is
    // discovered by test:unit's scripts/**/*.test.ts; it reads e2e/, src/ and e2e-helpers-allowlist.txt.
    const helperLaws = readFileSync(join(ROOT, "scripts/conformance/e2e-helpers.test.ts"), "utf8");
    for (const id of ["CF-HELPERS-3", "CF-HELPERS-5", "CF-HELPERS-6", "CF-HELPERS-7"])
      expect(helperLaws).toContain(id);
    // CF-HELPERS-11/12 (cursor-ci-speed part A, DEC-488, INC-1324): the same file judges the node
    // mint's first verify and the wait between a screen sign-out and a session write.
    for (const id of ["CF-HELPERS-11", "CF-HELPERS-12"]) expect(helperLaws).toContain(id);
    // CF-HELPERS-13 (cursor-bundle-8c-2a part A, INC-1326): the same file judges that only the
    // setup's one body posts the TOTP factor enrolment.
    expect(helperLaws).toContain("CF-HELPERS-13");
    // CF-HELPERS-14 (cursor-bundle-8c-2a part C, INC-1334): the same file judges that only the
    // legal helper seeds or removes the scratch legal chain.
    expect(helperLaws).toContain("CF-HELPERS-14");
    // CF-HELPERS-15 (cursor-bundle-8c-2b part C, INC-1336): the same file judges that only the
    // layout helper defines the card twin's rule (`isCardTwin`), each caller passing its boundary.
    expect(helperLaws).toContain("CF-HELPERS-15");
    // CF-HELPERS-16 (cursor-bundle-c7 part B, INC-1411's siblings): the same file judges that only
    // `gotoStyle` (e2e/helpers/ui.ts) opens /dev/style.
    expect(helperLaws).toContain("CF-HELPERS-16");
    // CF-HELPERS-17 (Lovable stage 2 part C, INC-1463): the same file judges that only the one
    // audit, `auditPage` (e2e/helpers/a11y.ts), imports axe or constructs `AxeBuilder`.
    expect(helperLaws).toContain("CF-HELPERS-17");
    // lockfile-hosts.test.ts CF-LOCK-1…2 (the lockfile turn, DEC-363) is discovered by test:unit's
    // scripts/**/*.test.ts; it reads bun.lock and lockfile-hosts-allowlist.txt.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/lockfile-hosts.test.ts"), "utf8"),
    ).toContain("CF-LOCK-2");
    // CF-LOCK-3 (cursor bundle C4, INC-1410): the same file runs scripts/restore-lock-addresses.ts
    // on a planted Bun-written lock — it fails CF-LOCK-1's empty-address finding before and passes after.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/lockfile-hosts.test.ts"), "utf8"),
    ).toContain("CF-LOCK-3");
    // db-proof.test.ts CF-DBP-10…12 (cursor bundle C4, D3 and D2): CI's backend lanes apply plainly (no
    // reference rows where browser tests run), scripts/ci/turn-migrations.sh is db:proof's one definition of
    // the change's files, and the acceptance check's live half is one library function for both.
    expect(readFileSync(join(ROOT, "scripts/conformance/db-proof.test.ts"), "utf8")).toContain(
      "CF-DBP-12",
    );
    // allowance-expiry.test.ts CF-EXPIRY-1…3 (cursor bundle C4, DEC-512): scripts/ci/allowance-expiry.ts
    // is run by ci.yml's build job with its self-test first.
    expect(readFileSync(join(ROOT, "scripts/ci/allowance-expiry.test.ts"), "utf8")).toContain(
      "CF-EXPIRY-3",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "bun scripts/ci/allowance-expiry.ts --self-test",
    );
    // cursor-stage3-x2: job-time.test.ts CF-JOBTIME-1 judges dev's job times (the reporter publishes
    // them, the component job reads them); gh-read.test.ts CF-GHAPI-1 refuses a second spawner of gh.
    for (const [file, id] of [
      ["scripts/ci/job-time.test.ts", "CF-JOBTIME-2"],
      ["scripts/ci/gh-read.test.ts", "CF-GHAPI-1"],
      // every fetch under e2e/ carries a deadline
      ["scripts/conformance/e2e-deadline.test.ts", "CF-E2E-DEADLINE-1"],
    ] as const)
      expect(readFileSync(join(ROOT, file), "utf8")).toContain(id);
    // slow-tests.test.ts CF-SLOW-1…7 (cursor bundle C5, INC-1394): ci.yml's component-test job writes
    // vitest's JSON report and runs scripts/ci/slow-tests.ts on it in the next step.
    expect(readFileSync(join(ROOT, "scripts/ci/slow-tests.test.ts"), "utf8")).toContain(
      "CF-SLOW-7",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      'bun scripts/ci/slow-tests.ts "${RUNNER_TEMP:-/tmp}/vitest-report.json"',
    );
    // pattern-sites.test.ts CF-PATTERN-4 and scripts/lib/pattern.test.ts CF-PATTERN-1…3
    // (housekeeping turn 2 Part D, INC-1102) are discovered by test:unit's scripts/**/*.test.ts;
    // the census reads scripts/ and pattern-sites-allowlist.txt.
    expect(readFileSync(join(ROOT, "scripts/conformance/pattern-sites.test.ts"), "utf8")).toContain(
      "CF-PATTERN-4",
    );
    expect(readFileSync(join(ROOT, "scripts/lib/pattern.test.ts"), "utf8")).toContain(
      "CF-PATTERN-3",
    );
    // install-browser-deps.test.ts CF-INSTALL-1…6 (housekeeping turn 3 Part A, INC-1101, DEC-366) is
    // discovered by test:unit's scripts/**/*.test.ts; CF-CID-1's seventh rule holds every workflow's
    // browser-library install to scripts/ci/install-browser-deps.sh.
    expect(readFileSync(join(ROOT, "scripts/ci/install-browser-deps.test.ts"), "utf8")).toContain(
      "CF-INSTALL-6",
    );
    // CF-INSTALL-8/9 (cursor-ci-speed part D, INC-1323, DEC-487): the same file proves the install
    // reads the distribution's own sources and leaves no apt file or scratch directory behind.
    expect(readFileSync(join(ROOT, "scripts/ci/install-browser-deps.test.ts"), "utf8")).toContain(
      "CF-INSTALL-9",
    );
    // e2e-failure-report.test.ts EFR-1 (housekeeping turn 3 Part B, INC-1101) runs the reporter's
    // in-file self-test, which ci.yml's verdict job also runs first.
    expect(readFileSync(join(ROOT, "scripts/e2e-failure-report.test.ts"), "utf8")).toContain(
      "EFR-1",
    );
    // audit-gate.test.ts AGX-1…15 (the picomatch advisory, DEC-405; the build-only hold, DEC-531) is discovered by test:unit's
    // scripts/**/*.test.ts; check-build-only.ts runs in ci.yml build-and-check (AGX-15); ci.yml's dependency-audit job runs scripts/audit-gate.sh, which reads
    // scripts/audit-exceptions.txt through scripts/audit-exceptions.ts.
    expect(readFileSync(join(ROOT, "scripts/audit-gate.test.ts"), "utf8")).toContain("AGX-15");
    expect(readFileSync(join(ROOT, "scripts/audit-gate.sh"), "utf8")).toContain(
      "scripts/audit-exceptions.ts",
    );
    // publish-evidence.test.ts CF-PUBLISH-1…3 (housekeeping turn 3 Part C, DEC-321) is discovered
    // by test:unit's scripts/**/*.test.ts; ci-deadlines.test.ts CF-CID-5/6 holds every publisher
    // call to its EVIDENCE_REF.
    expect(readFileSync(join(ROOT, "scripts/publish-evidence.test.ts"), "utf8")).toContain(
      "CF-PUBLISH-3",
    );
    expect(readFileSync(join(ROOT, "scripts/conformance/ci-deadlines.test.ts"), "utf8")).toContain(
      "CF-CID-6",
    );
    // docs-only.test.ts CF-DOCS-1…11 (housekeeping turn 3 Part D, DEC-365; the speed turn, DEC-375 a;
    // the CI turn, DEC-378 b) is discovered by test:unit's scripts/**/*.test.ts; ci.yml's `scope` job
    // runs scripts/ci/docs-only.ts, and check-promote-needs.sh's planted fixture proves promote's
    // explicit condition.
    expect(readFileSync(join(ROOT, "scripts/ci/docs-only.test.ts"), "utf8")).toContain(
      "CF-DOCS-11",
    );
    // docs-only.test.ts CF-DOCS-12/13 and pr-runs.test.ts CF-PRRUN-1…5 (cursor-ci-speed part C,
    // INC-1314) are discovered by test:unit's scripts/**/*.test.ts; ci.yml's `scope` job passes
    // DOCS_ONLY_DRAFT to scripts/ci/docs-only.ts.
    expect(readFileSync(join(ROOT, "scripts/ci/docs-only.test.ts"), "utf8")).toContain(
      "CF-DOCS-13",
    );
    expect(readFileSync(join(ROOT, "scripts/ci/pr-runs.test.ts"), "utf8")).toContain("CF-PRRUN-5");
    expect(readFileSync(join(ROOT, ".github/workflows/ci.yml"), "utf8")).toContain(
      "DOCS_ONLY_DRAFT",
    );
    // redact.test.ts CF-REDACT-1/2, backend-config.test.ts CF-BCFG-1/2 and ci-images.test.ts
    // CF-CI-IMG-5 (housekeeping turn 3 Part E) are discovered by test:unit's scripts/**/*.test.ts;
    // local-backend-proof.yml imports scripts/ci/redact.py and runs scripts/ci/backend-config.py.
    // CF-REDACT-3 (housekeeping turn 3b, DEC-368): redact.py and scripts/e2e-failure-report.ts read
    // scripts/ci/redaction-rules.json.
    expect(readFileSync(join(ROOT, "scripts/ci/redact.test.ts"), "utf8")).toContain("CF-REDACT-3");
    // Cursor bundle 7b (INC-1303, ruling 1 decision 15): every lane's auth server log, as counts —
    // local-backend-proof.yml runs scripts/ci/auth-log-capture.py (through redact.py) before the evidence.
    expect(readFileSync(join(ROOT, "scripts/ci/auth-log-capture.test.ts"), "utf8")).toContain(
      "CF-AUTHLOG-3",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "scripts/ci/auth-log-capture.py",
    );
    expect(readFileSync(join(ROOT, "scripts/ci/backend-config.test.ts"), "utf8")).toContain(
      "CF-BCFG-2",
    );
    expect(readFileSync(join(ROOT, "scripts/conformance/ci-images.test.ts"), "utf8")).toContain(
      "CF-CI-IMG-5",
    );
    // ci-images.test.ts CF-CI-IMG-6/7 (housekeeping turn 3, ruling 2, INC-1106): scripts/ci/cli-pin.ts
    // is the CLI pin's one reader — the outbound-calls guard, db-proof.sh and the tests read it there.
    expect(readFileSync(join(ROOT, "scripts/conformance/ci-images.test.ts"), "utf8")).toContain(
      "CF-CI-IMG-7",
    );
    // pictures.test.ts CF-PICTURE-1…3 (the pictures turn, INC-1121) is discovered by test:unit's
    // scripts/**/*.test.ts; it reads src/ and pictures-allowlist.txt. Its lint twin is CF-LINT-6.
    expect(readFileSync(join(ROOT, "scripts/conformance/pictures.test.ts"), "utf8")).toContain(
      "CF-PICTURE-3",
    );
    // rules.test.ts CF-RULES-1 (the speed turn, DEC-374) is discovered by test:unit's
    // scripts/**/*.test.ts; it reads .cursor/rules/*.mdc and AGENTS.md.
    expect(readFileSync(join(ROOT, "scripts/conformance/rules.test.ts"), "utf8")).toContain(
      "CF-RULES-1",
    );
    // lanes.test.ts CF-LANES-1 → 3 and lane-weights.test.ts LWM-1/2 (the speed turn, DEC-375 b,
    // DEC-376) are discovered by test:unit's scripts/**/*.test.ts; local-backend-proof.yml's
    // "Run proof lane" step runs scripts/ci/lane-plan.ts over scripts/ci/lane-weights.json.
    expect(readFileSync(join(ROOT, "scripts/conformance/lanes.test.ts"), "utf8")).toContain(
      "CF-LANES-3",
    );
    // CF-LANES-4 (the CI turn, DEC-378 a, INC-1136): lanes.test.ts runs the shared-value census
    // (shared-values.ts) over e2e/, the manifest and its allowlist.
    const lanesLaw = readFileSync(join(ROOT, "scripts/conformance/lanes.test.ts"), "utf8");
    expect(lanesLaw).toContain("CF-LANES-4");
    expect(lanesLaw).toContain('from "./shared-values"');
    expect(lanesLaw).toContain("scripts/conformance/shared-value-tables.txt");
    expect(lanesLaw).toContain("scripts/conformance/shared-values-allowlist.txt");
    expect(readFileSync(join(ROOT, "scripts/ci/lane-weights.test.ts"), "utf8")).toContain("LWM-2");
    // CF-LANES-7 and LWM-3…9 (cursor-ci-speed part B): the lanes read the weights backend-images
    // reads from the evidence branch (scripts/ci/lane-weights-read.sh), and the reporter writes them.
    expect(lanesLaw).toContain("CF-LANES-7");
    // CF-LANES-8 (cursor-bundle-8c-2a part B, INC-1333): the select step holds no literal seconds a
    // test; RPL-4 (repeat-lane.test.ts, INC-1333 and INC-1311): the repeat plan on a captured list
    // and the run's weights stays within the budget.
    expect(lanesLaw).toContain("CF-LANES-8");
    expect(readFileSync(join(ROOT, "scripts/conformance/repeat-lane.test.ts"), "utf8")).toContain(
      "RPL-4",
    );
    expect(readFileSync(join(ROOT, "scripts/ci/lane-weights.test.ts"), "utf8")).toContain("LWM-9");
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "scripts/ci/lane-weights-read.sh",
    );
    expect(readFileSync(join(ROOT, ".github/workflows/local-backend-proof.yml"), "utf8")).toContain(
      "scripts/ci/lane-plan.ts",
    );
    // forms.test.ts CF-FORM-1 → 5 (the forms-kit turn, DEC-339) is discovered by test:unit's
    // scripts/**/*.test.ts; it runs forms.ts's census over src/ against forms-allowlist.txt.
    const formsLaw = readFileSync(join(ROOT, "scripts/conformance/forms.test.ts"), "utf8");
    expect(formsLaw).toContain("CF-FORM-5");
    expect(formsLaw).toContain('from "./forms"');
    expect(formsLaw).toContain("scripts/conformance/forms-allowlist.txt");
    // server-log.test.ts CF-LOG-1…2 (cursor bundle C1, fix E) is discovered by test:unit's
    // scripts/**/*.test.ts; it refuses a console call in src/server/, src/routes/api/ and
    // src/server.ts outside the writer, src/server/log.ts. No allowlist.
    expect(readFileSync(join(ROOT, "scripts/conformance/server-log.test.ts"), "utf8")).toContain(
      "CF-LOG-2",
    );
    // after-answer.test.ts CF-AFT-1…3 (Stage 2 B3, Part A) is discovered by the same glob; it holds the
    // platform's after-answer hook to src/server.ts, src/server/request-scope.ts and
    // src/server/after-answer.ts, and `afterAnswer`'s callers to the routes of src/routes/api/. No allowlist.
    expect(readFileSync(join(ROOT, "scripts/conformance/after-answer.test.ts"), "utf8")).toContain(
      "CF-AFT-3",
    );
    // security-headers.test.ts CF-SHD-1…2 (cursor bundle C1, fix A) is discovered by the same glob; it
    // reads src/server.ts's fetch and fails when an answer of it does not pass through
    // withSecurityHeaders. e2e/security-headers.spec.ts (CSP-1…3) reads the built server.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/security-headers.test.ts"), "utf8"),
    ).toContain("CF-SHD-2");
    expect(readFileSync(join(ROOT, "e2e/security-headers.spec.ts"), "utf8")).toContain("CSP-3");
    // route-acts.test.ts CF-RAC-1…2 (cursor bundle C1, fix C, INC-1363) is discovered by the same
    // glob; it fails when an admin `.edit.tsx` page declares no acts (staticData.acts), allowlist
    // route-acts-allowlist.txt (empty since Lovable L8: the legal editor declares its acts, INC-1370).
    expect(readFileSync(join(ROOT, "scripts/conformance/route-acts.test.ts"), "utf8")).toContain(
      "CF-RAC-2",
    );
    expect(
      readFileSync(join(ROOT, "scripts/conformance/route-acts-allowlist.txt"), "utf8"),
    ).toContain("# CF-RAC-1");
    // env-print-hook.test.ts CF-ENVHOOK-1…12 (cursor bundle C2a, Part A, INC-1377; C3a, Part B, DEC-527; C9, INC-1423 and
    // INC-1425; cursor-stage2-b14, INC-1513) is discovered by the same glob; it drives .cursor/hooks/refuse-env-print.ts, the
    // beforeShellExecution hook named in .cursor/hooks.json (failClosed), from one table of commands refused and allowed,
    // and (CF-ENVHOOK-10…12, 5b) a push's self-review in a scratch repository: the entry hands the push judge the
    // repository's own reader (readPushReview).
    expect(
      readFileSync(join(ROOT, "scripts/conformance/env-print-hook.test.ts"), "utf8"),
    ).toContain("CF-ENVHOOK-12");
    expect(readFileSync(join(ROOT, ".cursor/hooks/refuse-env-print.ts"), "utf8")).toContain(
      "judgeCommand(command, readPackageTurn(), readPushReview())",
    );
    expect(readFileSync(join(ROOT, ".cursor/hooks.json"), "utf8")).toContain(
      ".cursor/hooks/refuse-env-print.ts",
    );
    // secret-args.test.ts CF-SECARGS-1…8 (cursor bundle C9, Part A, INC-1423) runs secret-args.ts's census over every
    // script of package.json, every shell file under scripts/ and every workflow run block (no secret-named variable
    // in a command's arguments); it is discovered by test:unit's scripts/**/*.test.ts. Its caller for the local run:
    // package.json's `e2e:local` is scripts/e2e-local.ts alone (e2e-local.test.ts ELL-1…8), which builds each child's
    // environment in its own process.
    expect(readFileSync(join(ROOT, "scripts/conformance/secret-args.test.ts"), "utf8")).toContain(
      "CF-SECARGS-8",
    );
    expect(readFileSync(join(ROOT, "scripts/e2e-local.test.ts"), "utf8")).toContain("ELL-8");
    expect(readFileSync(join(ROOT, "package.json"), "utf8")).toContain(
      '"e2e:local": "bun run scripts/e2e-local.ts"',
    );
    // pause-switches.test.ts CF-PAUSE-1…9 (cursor bundle C2a, Part C; widened by C2b, Part G) is discovered by the
    // same glob; it reads the migrations' last declarations through pause-switches.ts: each governed door refuses
    // paused:<switch> after its gate and before its first write (every function that writes 'screening' into a
    // listing's status is found by the census and governed by the posting switch), door_refused's gate codes hold
    // paused, transition_listing_core's move into screening holds its staff refusal, the sign-up hook reads the
    // signups switch first, its grants and scripts/ci/local-backend-config.toml turn it on for Auth alone.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/pause-switches.test.ts"), "utf8"),
    ).toContain("CF-PAUSE-9");
    // messages-store.test.ts CF-MSG-1…4 (cursor-stage3-b1) is discovered by the same glob; it reads the
    // migrations' last declarations through the door catalogue (messages-store.ts): only message_store
    // inserts into messages and conversations, no function that writes either is executable by a browser
    // role, every browser-callable reader of messages filters by the caller's own party row, and the
    // working limit of a body is one number in message_body_limit() and in the rules module. CF-MSG-7…10
    // (cursor-stage3-x1; messages-ladder.ts and messages-codes.ts) are in the same file: only standing_apply
    // writes the strike and limit tables, every code a messaging door declares is in the client's list and has
    // its words (or a line of messages-codes-allowlist.txt), every built kind but the ad's has the branch
    // of screening_verdicts_final and the delete trigger that remove its verdicts, and no reader of the
    // standing takes its total, on a function's last declaration or in a server file (its one allowlisted line,
    // my_standing, is in messages-total-allowlist.txt).
    const messagesStoreTest = readFileSync(
      join(ROOT, "scripts/conformance/messages-store.test.ts"),
      "utf8",
    );
    expect(messagesStoreTest).toContain("CF-MSG-9");
    expect(messagesStoreTest).toContain("CF-MSG-10");
    // CF-MSG-11 (cursor-stage3-x1b; messages-callers.ts), in the same file: every messaging function
    // that service_role alone may execute has a caller — a server file's quoted name, another
    // function's body, a trigger or a registered job (messages-callers-allowlist.txt, one dated line).
    expect(messagesStoreTest).toContain("CF-MSG-11");
    // CF-MSG-12 and CF-MSG-13 (cursor-stage3-x1b; messages-doors.ts), in the same file: every notice
    // event that names a row to act on has a door its person may call, and every reason the report
    // sheet offers is one conversation_report accepts.
    expect(messagesStoreTest).toContain("CF-MSG-12");
    expect(messagesStoreTest).toContain("CF-MSG-13");
    // CF-MSG-15 and CF-MSG-16 (cursor-stage3-x2), in the same file: every conversation door asks the party
    // function, and the store moves no seen or archive mark for an automatic message.
    expect(messagesStoreTest).toContain("CF-MSG-15");
    expect(messagesStoreTest).toContain("CF-MSG-16");
    // cursor-stage3-x2's censuses, discovered by the same glob; each reads the migrations' newest function
    // bodies: the shop's rights and the staff's never meet; a market switch is read through its reader and
    // every market has every row; the ad page's doors take the public id; the cases' letters have one
    // writer and no member reads a note; an under-18 pause stands on a quote; a limit is read with its
    // market's row (market-dials-allowlist.txt).
    for (const [census, last] of [
      ["shop-rights", "CF-SHOP-2"],
      ["market-features", "CF-MKF-2"],
      ["public-id-doors", "CF-PUBID-1"],
      ["case-store", "CF-CASE-2"],
      ["age-check", "CF-AGE-1"],
      ["market-dials", "CF-MKD-1"],
      // cursor-stage3-x3: the link rule of the screens and the database's are one (link-samples.ts)
      ["link-rule", "CF-LINK-3"],
      // cursor-stage3-x3: a held record is never erased; the Telegram bot's words, link and secrets; a
      // post says what a visitor reads; no model is given a tool or an address
      ["holds", "CF-HOLD-2"],
      ["telegram", "CF-TG-4"],
      ["site-channels", "CF-SCH-1"],
      ["ai-tools", "CF-AIT-2"],
      // cursor-stage3-sec1: a dial whose decision names its number is seeded with it (INC-1703)
      ["dial-decisions", "SEC3-D2"],
    ])
      expect(readFileSync(join(ROOT, `scripts/conformance/${census}.test.ts`), "utf8")).toContain(
        last,
      );
    // scheduled-jobs.test.ts CF-JOBS-1…4 (cursor bundle C2a, Part B) is discovered by the same glob; it reads
    // the migrations in file order through scheduled-jobs.ts: every cron line is a scheduled_jobs row's
    // (same interval, job_run for a sql job, job_call for a route job), no body or CHECK lists a job.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/scheduled-jobs.test.ts"), "utf8"),
    ).toContain("CF-JOBS-4");
    // markets.test.ts CF-MARKETS-1…5 (cursor bundle C2b, Part A) is discovered by the same glob; it reads the
    // migrations' last state through schema-state.ts: public.markets has its columns and is born closed (row-level
    // security, four deny policies, no browser grant), market_partition / admin_markets / admin_set_market are
    // granted as designed with their manifest and public-surface lines, and no function body or source file outside
    // src/server/media/ names a storage partition by literal (its allowlist: markets-allowlist.txt).
    expect(readFileSync(join(ROOT, "scripts/conformance/markets.test.ts"), "utf8")).toContain(
      "CF-MARKETS-5",
    );
    // market-columns.test.ts CF-MARKET-COLUMNS-1…4 (cursor bundle C2b, Part B) is discovered by the same glob; it
    // reads the migrations' last state through schema-state.ts: every public column named …country_code, or
    // scope_country, has its line in market-columns.txt, and a market column references markets and carries the
    // market_row_check trigger.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/market-columns.test.ts"), "utf8"),
    ).toContain("CF-MARKET-COLUMNS-4");
    // scratch-market-removal.test.ts SMR-1…4 (cursor stage 2 B4, Part D, INC-1475) is discovered by the same glob; it
    // reads the migrations' keys through schema-state.ts (each with its delete action) and the one remover's text:
    // every key to countries or markets that holds the row in place (NO ACTION or RESTRICT) has a delete step in
    // removeScratchMarketRows (e2e/helpers/scratch-market-rows.ts) or a line in scratch-market-removal-allowlist.txt.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/scratch-market-removal.test.ts"), "utf8"),
    ).toContain("SMR-3");
    // schema-template.test.ts CF-SCHEMA-TEMPLATE-1…3 (cursor bundle C2b, Part C) is discovered by the same glob; it
    // reads the migrations' last state through schema-state.ts: every public table created from the floor (this
    // lane's first migration) has row-level security, its grant lines, created_at, updated_at with the
    // update_updated_at_column trigger, its country columns classed and, with a person column, its pool-reset-map line.
    expect(
      readFileSync(join(ROOT, "scripts/conformance/schema-template.test.ts"), "utf8"),
    ).toContain("CF-SCHEMA-TEMPLATE-3");
    // sql-locale.test.ts CF-SQL-LOCALE-1…2 (cursor bundle C2b, Part D, INC-954) is discovered by the same glob; it
    // reads the migrations' last declarations through migration-reader.ts: no function body outside is_country_code
    // and language_code holds [A-Z]{2} or a quoted language, country or currency code (its allowlist:
    // sql-locale-allowlist.txt).
    expect(readFileSync(join(ROOT, "scripts/conformance/sql-locale.test.ts"), "utf8")).toContain(
      "CF-SQL-LOCALE-2",
    );
    // fk-index.test.ts CF-FK-INDEX-1…5 (cursor bundle C2b, Part E; INC-1388, INC-1400) is discovered by the same glob;
    // it reads the migrations' last state through schema-state.ts and migration-reader.ts: every public foreign key
    // has an index, no role has two permissive policies for an action, no policy or body outside listing_is_public
    // writes the visible-ad rule (its allowlist: fk-index-allowlist.txt), every caller passes
    // (SELECT public.sold_cutoff()) as the third argument, and the rule's body calls no function.
    expect(readFileSync(join(ROOT, "scripts/conformance/fk-index.test.ts"), "utf8")).toContain(
      "CF-FK-INDEX-5",
    );
    // storage-delete.test.ts CF-STORAGE-DELETE-1…3 (cursor bundle C2b, Part F, INC-1167) is discovered by the
    // same glob; it reads src/ and scripts/ through storage-delete.ts: no file outside the storage-purge job (and
    // the adapter that defines the operation) calls deleteObject or the storage API's remove, and the AFTER DELETE
    // trigger on listing_photos exists (its allowlist: storage-delete-allowlist.txt).
    expect(
      readFileSync(join(ROOT, "scripts/conformance/storage-delete.test.ts"), "utf8"),
    ).toContain("CF-STORAGE-DELETE-3");
    // browser-hosts.test.ts CF-HOSTS-1…4 (cursor bundle C2a, Part F, INC-1378) is discovered by the same glob;
    // it reads the policy src/server/security-headers.ts builds against every https/http literal of the
    // browser-side files of src/ (browser-hosts.ts), the allowlist browser-hosts-allowlist.txt holding the
    // links and names that are no load.
    expect(readFileSync(join(ROOT, "scripts/conformance/browser-hosts.test.ts"), "utf8")).toContain(
      "CF-HOSTS-4",
    );
  });

  it("CF-WIRED-2 a basename no caller names is reported", () => {
    expect(missingCallers(["scripts/check-planted-thing.sh"], "some other text")).toEqual([
      "scripts/check-planted-thing.sh",
    ]);
    expect(
      missingCallers(["scripts/check-planted-thing.sh"], "bash scripts/check-planted-thing.sh"),
    ).toEqual([]);
  });

  it("CF-WIRED-5 a check-*.test.ts naming only itself is outside the domain; a check-*.ts named only by its own test fails (INC-1466)", () => {
    const root = mkdtempSync(join(tmpdir(), "wired-"));
    try {
      mkdirSync(join(root, "scripts"), { recursive: true });
      mkdirSync(join(root, ".github", "workflows"), { recursive: true });
      mkdirSync(join(root, "src"), { recursive: true });
      writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: { lint: "eslint ." } }));
      writeFileSync(
        join(root, "scripts", "check-alone.test.ts"),
        'it("check-alone.test names only itself", () => {});\n',
      );
      writeFileSync(join(root, "scripts", "check-planted.ts"), "export const x = 1;\n");
      writeFileSync(
        join(root, "scripts", "check-planted.test.ts"),
        'import "./check-planted";\nit("check-planted", () => {});\n',
      );
      writeFileSync(join(root, "scripts", "shared-planted.ts"), "export function check() {}\n");
      writeFileSync(
        join(root, "scripts", "shared-planted.test.ts"),
        'import "./shared-planted";\nit("shared-planted", () => {});\n',
      );
      const domain = wiredDomain(root);
      expect(domain).toEqual(["scripts/check-planted.ts", "scripts/shared-planted.ts"]);
      expect(missingCallers(domain, callerFiles(root))).toEqual(["scripts/check-planted.ts"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("CF-WIRED-3 every .mjs a scripts/ TypeScript file imports is declared beside it", () => {
    const files = new Map<string, string>();
    for (const file of walkFiles([join(ROOT, "scripts")], { ext: ["ts", "tsx", "mts"] }))
      files.set(relative(ROOT, file).split("\\").join("/"), readFileSync(file, "utf8"));
    const importers = [...files].filter(
      ([file, text]) => /\.tsx?$/.test(file) && /\.mjs["']/.test(text),
    );
    console.log(`[wired] .mjs importers: ${importers.length}`);
    expect(importers.length).toBeGreaterThanOrEqual(6);
    expect(undeclaredMjsImports(files)).toEqual([]);
  });

  it("CF-WIRED-4 an undeclared .mjs import, or a name its declaration lacks, is reported", () => {
    const planted = new Map([
      [
        "scripts/a.test.ts",
        'import { one, two as second } from "./a.mjs";\nimport b from "./b.mjs";',
      ],
      ["scripts/ci/c.ts", 'import {\n  three,\n} from "../a.mjs";\nimport * as d from "./d.mjs";'],
      ["scripts/a.d.mts", "export const one: number;\nexport function three(): void;"],
      ["scripts/b.d.mts", "export const b: number;"],
      ["scripts/a.mjs", "export const one = 1;"],
      ["e2e/e.ts", 'import { x } from "./e.mjs";'],
    ]);
    expect(undeclaredMjsImports(planted)).toEqual([
      "scripts/a.test.ts imports default: scripts/b.d.mts lacks it",
      "scripts/a.test.ts imports two: scripts/a.d.mts lacks it",
      "scripts/ci/c.ts imports ./d.mjs: no scripts/ci/d.d.mts",
    ]);
    planted.set(
      "scripts/a.d.mts",
      "declare const one: number, two: string;\nexport function three(): void;\nexport { one, two };",
    );
    planted.set("scripts/b.d.mts", "export default 1;");
    planted.set("scripts/ci/d.d.mts", "export {};");
    expect(undeclaredMjsImports(planted)).toEqual([]);
  });

  it("CF-TSC-1 typecheck runs both projects; the scripts project's exclude is the import census of .claude/", () => {
    const imports = new Map<string, string[]>();
    for (const file of walkFiles([join(ROOT, "scripts")], { ext: ["ts", "tsx", "mts"] }))
      imports.set(
        relative(ROOT, file).split("\\").join("/"),
        importsOf(readFileSync(file, "utf8")),
      );
    const reach = kitReach(imports);
    console.log(`[wired] files reaching .claude/: ${reach.length} (${reach.join(", ")})`);
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
      scripts?: Record<string, string>;
    };
    const typecheck = pkg.scripts?.["typecheck"] ?? "";
    const config = readFileSync(join(ROOT, "tsconfig.scripts.json"), "utf8");
    expect(typecheckReachProblems(typecheck, config, reach)).toEqual([]);

    // Planted: the census follows imports, never a path named in a string.
    expect(importsOf('const s = \'from "../../.claude/hooks/lib"\';\nimport "./x";')).toEqual([
      "./x",
    ]);
    const planted = new Map([
      ["scripts/a.ts", ["../.claude/hooks/lib", "node:fs"]],
      ["scripts/b.test.ts", ["./a"]],
      ["scripts/ci/c.ts", ["../b.test.ts"]],
      ["scripts/d.ts", ["./e"]],
      ["scripts/e.ts", []],
    ]);
    expect(kitReach(planted)).toEqual(["scripts/a.ts", "scripts/b.test.ts", "scripts/ci/c.ts"]);
    // Planted bypasses: an include without scripts/, one project run, a fourth or missing exclude.
    const noScripts = config.replace('"scripts/**/*.ts", ', "");
    expect(typecheckReachProblems(typecheck, noScripts, reach)).toEqual([
      "include lacks scripts/**/*.ts",
    ]);
    expect(typecheckReachProblems("tsc --noEmit", config, reach)).toEqual([
      "`typecheck` does not run tsconfig.scripts.json",
    ]);
    expect(typecheckReachProblems(typecheck, config, [...reach, "scripts/planted.ts"])).toEqual([
      "exclude lacks scripts/planted.ts, which reaches .claude/",
    ]);
    expect(typecheckReachProblems(typecheck, config, reach.slice(1))).toEqual([
      `exclude names ${reach[0] ?? ""}, which reaches no .claude/`,
    ]);
  });
});
