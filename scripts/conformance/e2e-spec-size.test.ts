import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { titlesIn } from "../test-ids";
import { readAllowlist, report, walkFiles } from "./kit";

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
 */

type Finding = { file: string; line: number; what: string };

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
});
