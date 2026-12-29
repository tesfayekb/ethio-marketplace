import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * cursor-s5-r (INC-2011) — A BROWSER TEST NAMES THE PART OF THE PAGE IT MEANS. The shell stands on
 * every page and gains controls of its own, so `page.locator('form button[type="submit"]')` found two
 * buttons the day the header's search box got one, and 262 tests failed in one run. A control is found
 * by its test id, its role and name, or an element selector that starts at a named part (`main form …`,
 * `#auth-email`); a bare form is taken with `.filter({ has: … })`.
 *
 * - CF-E2E-PAGE-1: no file under e2e/ asks the whole page for a bare form control.
 *   A sweep that reads every field of a page lists its kinds (`input, textarea, select`) and is not one.
 * - CF-E2E-PAGE-2: the self-test.
 * It misses a selector held in a variable.
 */
type Finding = { file: string; line: number; what: string };
const WIDE =
  /\bpage\s*\.locator\(\s*(['"`])(?:(?:form\s+)?(?:button|input|select|textarea)\b|form\s*[>+~])(?!(?:(?!\1)[\s\S])*, (?:textarea|select|input)\b)/g;

export function pageWide(file: string, text: string): Finding[] {
  return [...text.matchAll(WIDE)].map((hit) => ({
    file,
    line: text.slice(0, hit.index).split("\n").length,
    what: "a form control asked of the whole page; start the selector at the page's own part (`main form …`)",
  }));
}

describe("a browser test names the part of the page it means (INC-2011)", () => {
  it("CF-E2E-PAGE-1 no e2e file asks the whole page for a bare form control", () => {
    const files = walkFiles(["e2e"], { ext: ["ts"] });
    // The reader found the tree: an empty reading would pass everything.
    expect(files.length).toBeGreaterThan(100);
    const findings = files.flatMap((path) =>
      pageWide(relative(".", path).split(sep).join("/"), readFileSync(path, "utf8")),
    );
    expect(report(findings)).toBe("");
  });

  it("CF-E2E-PAGE-2 a planted page-wide control is found on its line; a scoped one, a filtered form, an id and a sweep of every field are not", () => {
    const text = [
      "await page.locator('form button[type=\"submit\"]').click();",
      'await page.locator("input").fill("x");',
      "await page.locator('main form button[type=\"submit\"]').click();",
      'const form = page.locator("form").filter({ has: field });',
      'await dialog.locator("select").selectOption("a");',
      'await page.locator("#auth-email").fill("x");',
      'const fields = page.locator("input:not([type=hidden]), textarea, select");',
    ].join("\n");
    expect(pageWide("e2e/planted.spec.ts", text).map((finding) => finding.line)).toEqual([1, 2]);
  });
});
