import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { titlesIn } from "../test-ids";
import { TREE_SCAN_MS, readAllowlist, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor bundle C4, E3 (INC-1364) — A SPEC FILE IS NOT OVER THE TEST RULES' SIZE.
 * Playwright's lanes take whole spec files (`fullyParallel: false`, DEC-375 b), so one large file is
 * one lane's long pole. Rule 20 (`.cursor/rules/20-tests.mdc`) says "No spec file carries more than
 * ~25 tests — split by area, titles and bodies intact, hooks travelling with their tests". The limit
 * is read from that sentence, never typed here; the count is `titlesIn` (scripts/test-ids.ts), the one
 * reader of test titles.
 *
 * - CF-E2E-SIZE-1: no file under e2e/ holds more tests than the rule's limit, beyond the files
 *   named in e2e-spec-size-allowlist.txt: `<file>#<count>` | reason | until. A file's count only
 *   falls (a stale line, a count that moved, an expired date fails); a new file over the limit fails.
 * - CF-E2E-SIZE-2: the self-test — the limit is read from the rule's words, a planted file of
 *   limit + 1 tests fails and one of exactly the limit passes.
 * - CF-E2E-SIZE-3 (INC-1564): an allowance never rises. A line's key carries the count, so a spec that
 *   grew past its line could be "fixed" by editing the number (the screening spec's line went 31 → 33
 *   → 34 that way). Each line has a ceiling in CEILINGS below, its count when this guard landed: a line
 *   above its ceiling fails, a line with no ceiling fails (a file over the limit is split, not listed),
 *   a ceiling with no line fails (a split removes both). A ceiling only falls; raising one is a guard
 *   change, never a spec's.
 * - CF-E2E-SIZE-4: the self-test of the ceilings — planted raises and a new line fail, a fall passes.
 */

type Finding = { file: string; line: number; what: string };

/** The ceilings of the allowance lines (INC-1564), each its count when the guard landed; they only fall. */
export const CEILINGS: ReadonlyMap<string, number> = new Map([
  ["e2e/ad-page.spec.ts", 41],
  ["e2e/admin-categories-lifecycle.spec.ts", 26],
  ["e2e/admin-listings.spec.ts", 40],
  ["e2e/admin-screening.spec.ts", 30],
  ["e2e/photo-pipeline.spec.ts", 35],
  ["e2e/post-wizard-bundle2.spec.ts", 35],
  ["e2e/post-wizard-pricing.spec.ts", 26],
  ["e2e/post-wizard-specs.spec.ts", 39],
  ["e2e/posting-routes.spec.ts", 40],
  ["e2e/shell.spec.ts", 113],
]);

/** The counts the allowlist's lines carry (`<file>#<count> | reason | until`), by file. */
export function allowedCounts(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const line of text.split("\n")) {
    const key = line.startsWith("#") ? undefined : line.split(" | ")[0]?.trim();
    const match = key === undefined ? null : /^(.+)#(\d+)$/.exec(key);
    if (match?.[1] !== undefined && match[2] !== undefined) counts.set(match[1], Number(match[2]));
  }
  return counts;
}

/** What the ceilings refuse: a raised line, a line with no ceiling, a ceiling with no line. */
export function ceilingFindings(
  allowed: ReadonlyMap<string, number>,
  ceilings: ReadonlyMap<string, number>,
): Finding[] {
  const findings: Finding[] = [];
  for (const [file, count] of allowed) {
    const ceiling = ceilings.get(file);
    if (ceiling === undefined)
      findings.push({
        file,
        line: 1,
        what: `an allowance line with no ceiling: a file over the limit is split by area, not listed (INC-1564)`,
      });
    else if (count > ceiling)
      findings.push({
        file,
        line: 1,
        what: `its allowance count ${count} is above its ceiling ${ceiling}: an allowance only falls (INC-1564)`,
      });
  }
  for (const file of ceilings.keys())
    if (!allowed.has(file))
      findings.push({
        file,
        line: 1,
        what: "a ceiling with no allowance line: remove the ceiling with the line (INC-1564)",
      });
  return findings;
}

const RULE = ".cursor/rules/20-tests.mdc";
const ALLOWLIST = "scripts/conformance/e2e-spec-size-allowlist.txt";

/** The size law's limit, read from rule 20's sentence ("No spec file carries more than ~25 tests"). */
export function limitFromRule(text: string): number {
  const match = /No spec file carries more than ~?(\d+) tests/.exec(text.replace(/\s+/g, " "));
  if (match?.[1] === undefined) throw new Error(`${RULE} no longer states the spec size limit`);
  return Number(match[1]);
}

/** Each file's test count, for the files over the limit. */
export function oversize(files: Map<string, string>, limit: number): Map<string, number> {
  const over = new Map<string, number>();
  for (const [file, text] of files) {
    const count = titlesIn(file, text).length;
    if (count > limit) over.set(file, count);
  }
  return over;
}

describe("a spec file stays within the test rules' size (INC-1364, rule 20)", () => {
  it("CF-E2E-SIZE-1 no spec file is over the rule's limit beyond the files named, by count", () => {
    const limit = limitFromRule(readFileSync(RULE, "utf8"));
    const files = new Map(
      walkFiles(["e2e"], { ext: ["ts"] })
        .filter((file) => file.endsWith(".spec.ts"))
        .map((file) => [file, readFileSync(file, "utf8")] as const),
    );
    const over = oversize(files, limit);
    const keys = [...over].map(([file, count]) => `${file}#${count}`);
    console.log(
      `[e2e-spec-size] limit: ${limit}, spec files: ${files.size}, over the limit: ${over.size}`,
    );
    const allowances = readAllowlist(ALLOWLIST, keys);
    const unnamed: Finding[] = [...over]
      .filter(([file, count]) => !allowances.has(`${file}#${count}`))
      .map(([file, count]) => ({
        file,
        line: 1,
        what: `${count} tests, over rule 20's ${limit}: split it by area (titles and bodies intact, hooks travelling), or the count is not the allowance's`,
      }));
    expect(report(unnamed)).toBe("");
  });

  it("CF-E2E-SIZE-2 planted: the limit is read from the rule; a file one over fails and one at the limit passes", () => {
    expect(limitFromRule("- No spec file carries more than ~25 tests — split\n  by area")).toBe(25);
    expect(limitFromRule("No spec file carries\n more than ~30 tests")).toBe(30);
    expect(() => limitFromRule("no limit stated")).toThrow("no longer states");
    expect(limitFromRule(readFileSync(RULE, "utf8"))).toBeGreaterThan(0);
    const spec = (n: number) =>
      Array.from({ length: n }, (_, i) => `test("P-${i + 1} a test", async () => {});`).join("\n");
    const planted = new Map([
      ["e2e/at-limit.spec.ts", spec(25)],
      ["e2e/over-limit.spec.ts", spec(26)],
    ]);
    expect([...oversize(planted, 25)]).toEqual([["e2e/over-limit.spec.ts", 26]]);
  });

  it("CF-E2E-SIZE-3 no allowance line is above its ceiling, none lacks one, and no ceiling outlives its line", () => {
    const allowed = allowedCounts(readFileSync(ALLOWLIST, "utf8"));
    expect(allowed.size, "the allowlist has lines").toBeGreaterThan(0);
    expect(report(ceilingFindings(allowed, CEILINGS))).toBe("");
  });

  it("CF-E2E-SIZE-4 planted: a raised line, a line of a new file and a ceiling left behind fail; a fallen line passes", () => {
    const ceilings = new Map([
      ["e2e/a.spec.ts", 30],
      ["e2e/b.spec.ts", 40],
    ]);
    const find = (text: string) =>
      ceilingFindings(allowedCounts(text), ceilings).map((f) => f.file);
    const line = (file: string, count: number) => `${file}#${count} | reason | 2027-03-31`;
    expect(find([line("e2e/a.spec.ts", 30), line("e2e/b.spec.ts", 39)].join("\n"))).toEqual([]);
    // a spec that grew and whose line was edited to fit
    expect(find([line("e2e/a.spec.ts", 31), line("e2e/b.spec.ts", 40)].join("\n"))).toEqual([
      "e2e/a.spec.ts",
    ]);
    // a new file over the limit asking to be listed
    expect(
      find(
        [line("e2e/a.spec.ts", 30), line("e2e/b.spec.ts", 40), line("e2e/c.spec.ts", 26)].join(
          "\n",
        ),
      ),
    ).toEqual(["e2e/c.spec.ts"]);
    // a split that removed its line and left its ceiling
    expect(find(line("e2e/a.spec.ts", 30))).toEqual(["e2e/b.spec.ts"]);
    // comments and blank lines are no lines
    expect(
      find(
        [
          "# e2e/z.spec.ts#99 | x | y",
          "",
          line("e2e/a.spec.ts", 30),
          line("e2e/b.spec.ts", 40),
        ].join("\n"),
      ),
    ).toEqual([]);
  });
});
