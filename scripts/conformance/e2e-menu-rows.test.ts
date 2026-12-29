import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, codeOf, readAllowlist, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor stage 2 b12, Part D (INC-1503) — AN ADMIN SECTION'S MENU ROW HAS ONE READER.
 * Where the menu draws a section's row depends on the width: below 768 px in the drawer, from
 * 768 px in its group's side panel, which the group's row opens by hover (D240). Five specs each
 * wrote that branch by hand, and each went stale on its own when the menu moved (INC-1503).
 * `adminMenuRow` (e2e/helpers/ui.ts) reads it for any section, derived from `ADMIN_SECTIONS` and
 * `sectionGroupId`.
 *
 * - CF-MENUROW-1: no file under e2e/ but the helper names a menu row's testid (`rail-item-ad-…`,
 *   `admin-group-…`), beyond the files named in e2e-menu-rows-allowlist.txt: `<file>#<lines>` |
 *   reason | until, the count of code lines (comments blanked) that name one. The count only
 *   falls: a stale line, a count that moved or an expired date fails; a new reader fails.
 * - CF-MENUROW-2: the self-test — a planted spec naming either testid is refused, a comment is
 *   not a reader, and the helper itself is the one file outside the census.
 */

type Finding = { file: string; line: number; what: string };

const HELPER = "e2e/helpers/ui.ts";
const ALLOWLIST = "scripts/conformance/e2e-menu-rows-allowlist.txt";
const ROW_TESTID = /rail-item-ad-|admin-group-/;

/** Each file's count of code lines that name a menu row's testid (the helper's own excluded). */
export function menuRowReaders(files: Map<string, string>): Map<string, number> {
  const readers = new Map<string, number>();
  for (const [file, text] of files) {
    if (file === HELPER) continue;
    const count = codeOf(text)
      .split("\n")
      .filter((line) => ROW_TESTID.test(line)).length;
    if (count > 0) readers.set(file, count);
  }
  return readers;
}

describe("an admin section's menu row has one reader (INC-1503)", () => {
  it("CF-MENUROW-1 no spec reads a menu row's testid beyond the files named, by count", () => {
    const files = new Map(
      walkFiles(["e2e"], { ext: ["ts"] }).map(
        (file) => [file, readFileSync(file, "utf8")] as const,
      ),
    );
    const readers = menuRowReaders(files);
    const keys = [...readers].map(([file, count]) => `${file}#${count}`);
    console.log(`[e2e-menu-rows] files: ${files.size}, readers beyond the helper: ${readers.size}`);
    const allowances = readAllowlist(ALLOWLIST, keys);
    const unnamed: Finding[] = [...readers]
      .filter(([file, count]) => !allowances.has(`${file}#${count}`))
      .map(([file, count]) => ({
        file,
        line: 1,
        what: `${count} line(s) name a menu row's testid: read the row through adminMenuRow (${HELPER}), or the count is not the allowance's`,
      }));
    expect(report(unnamed)).toBe("");
  });

  it("CF-MENUROW-2 planted: a spec naming a row's testid is refused; a comment and the helper are not", () => {
    const planted = new Map([
      [HELPER, 'page.getByTestId(`rail-item-ad-${id}`); page.getByTestId("admin-group-x");'],
      ["e2e/planted-row.spec.ts", "await rail.getByTestId(`rail-item-ad-${id}`).click();"],
      [
        "e2e/planted-group.spec.ts",
        [
          'const a = rail.getByTestId("admin-group-services");',
          "await a.hover(); // admin-group-x",
        ].join("\n"),
      ],
      ["e2e/planted-comment.spec.ts", "// the rail-item-ad-safety row\nconst x = 1;"],
      ["e2e/planted-clean.spec.ts", 'await adminMenuRow(page, "safety", read);'],
    ]);
    expect([...menuRowReaders(planted)]).toEqual([
      ["e2e/planted-row.spec.ts", 1],
      ["e2e/planted-group.spec.ts", 1],
    ]);
  });
});
