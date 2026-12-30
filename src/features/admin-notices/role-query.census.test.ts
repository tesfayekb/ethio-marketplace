import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1683 — the notice control page draws one row for every notice kind, and the kinds grow with
 * every stage. A timed role query over the whole page (`screen.findByRole`, `screen.findAllByRole`)
 * costs more with each kind, and Testing Library gives it one second: NCP-12 ran out of it on CI
 * once Stage 3 added eight kinds. In this folder's component tests a timed role query searches the
 * region that holds its control, through `within(...)`, never the whole page.
 */
const FOLDER = "src/features/admin-notices";
const WHOLE_PAGE = /\bscreen\.find(?:All)?ByRole\(/g;

export function wholePageRoleQueries(text: string): number[] {
  const lines: number[] = [];
  text.split("\n").forEach((line, index) => {
    if (line.trimStart().startsWith("//") || line.trimStart().startsWith("*")) return;
    if (line.match(WHOLE_PAGE)) lines.push(index + 1);
  });
  return lines;
}

/**
 * INC-1691 — the same page, drawn several times inside one test: NCP-9 drew the whole page four
 * times in a loop and came within the slow-test line on CI. A test of this folder never calls
 * `draw()` inside a loop; each case is its own test (`it.each`), with its own time.
 */
const IT_START = /^\s*it(?:\.each\(.*)?\(/;
const LOOP_START = /\bfor \(|\.forEach\(/;
const DRAW = /\bdraw\(\)/;

export function drawsInLoop(text: string): number[] {
  const lines: number[] = [];
  // pending: a loop has started and its body's first brace is not yet read; depth: braces open in it
  let pending = false;
  let depth = 0;
  text.split("\n").forEach((line, index) => {
    const code = line.trimStart();
    if (code.startsWith("//") || code.startsWith("*")) return;
    if (IT_START.test(line)) {
      pending = false;
      depth = 0;
    }
    if (!pending && depth === 0 && LOOP_START.test(line)) pending = true;
    if ((pending || depth > 0) && DRAW.test(line)) lines.push(index + 1);
    if (!pending && depth === 0) return;
    const change = (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;
    if (pending && line.includes("{")) {
      pending = false;
      depth = Math.max(0, change);
    } else if (!pending) depth = Math.max(0, depth + change);
  });
  return lines;
}

/**
 * INC-1944 — the same page, searched whole once for each kind: NCP-1 and NCP-11 looked for every
 * kind's row and controls from the top of the page and met the slow-test limit on CI. In a loop over
 * the kinds a test searches the kind's own row, read once before the loop (`kindRows`).
 */
const KIND_LOOP =
  /\bof (?:MATRIX_ANSWER\.events|staff)\)|\bMATRIX_ANSWER\.events\.(?:map|forEach)\(/;
const PAGE_SEARCH = /\b(?:screen\.\w+|first|control|controls|kindRows?)\(/;

export function pageSearchesInKindLoop(text: string): number[] {
  const lines: number[] = [];
  // open: brackets of the loop's own statement still open; the statement ends at `;` or `}` with none
  let inside = false;
  let open = 0;
  text.split("\n").forEach((line, index) => {
    const code = line.trimStart();
    if (code.startsWith("//") || code.startsWith("*") || code.startsWith("/*")) return;
    const start = inside ? 0 : line.search(KIND_LOOP);
    if (start < 0) return;
    const part = line.slice(start);
    if (PAGE_SEARCH.test(part)) lines.push(index + 1);
    if (!inside) open = part.startsWith("of ") ? 1 : 0;
    inside = true;
    open += (part.match(/[({[]/g) ?? []).length - (part.match(/[)}\]]/g) ?? []).length;
    if (open <= 0 && /[;,}]$/.test(part)) inside = false;
  });
  return lines;
}

const componentTests = () =>
  walkFiles([FOLDER], { ext: ["tsx"] }).filter((file) => file.endsWith(".test.tsx"));

describe("RQC the notice control page's tests search a region, never the whole page (INC-1683)", () => {
  it("RQC-1 no component test of the folder makes a timed role query over the whole page", () => {
    const found = componentTests().flatMap((file) =>
      wholePageRoleQueries(readFileSync(file, "utf8")).map((line) => `${file}:${line}`),
    );
    expect(componentTests().length).toBeGreaterThan(0);
    expect(found).toEqual([]);
  });

  it("RQC-2 the census finds a planted whole-page query and passes a scoped one", () => {
    expect(wholePageRoleQueries('await screen.findByRole("combobox", { name });')).toEqual([1]);
    expect(wholePageRoleQueries('x;\nawait screen.findAllByRole("option");')).toEqual([2]);
    expect(wholePageRoleQueries('await panel.findByRole("combobox", { name });')).toEqual([]);
    expect(wholePageRoleQueries('await within(row).findAllByRole("switch");')).toEqual([]);
    expect(wholePageRoleQueries("// screen.findByRole( in a comment")).toEqual([]);
  });

  it("RQC-3 no component test of the folder draws the page inside a loop (INC-1691)", () => {
    const found = componentTests().flatMap((file) =>
      drawsInLoop(readFileSync(file, "utf8")).map((line) => `${file}:${line}`),
    );
    expect(found).toEqual([]);
  });

  it("RQC-4 the census finds a planted draw in a loop and passes a draw after it", () => {
    const loop = 'it("x", async () => {\n  for (const a of b) {\n    draw();\n  }\n  draw();\n});';
    expect(drawsInLoop(loop)).toEqual([3]);
    expect(
      drawsInLoop('it("y", () => {\n  rows.forEach((row) => {\n    draw();\n  });\n});'),
    ).toEqual([3]);
    expect(drawsInLoop('it("z", () => {\n  draw();\n  cleanup();\n  draw();\n});')).toEqual([]);
    expect(drawsInLoop("// for (x) { draw() } in a comment")).toEqual([]);
    const header =
      'it("w", async () => {\n  for (const [a, b] of [\n    ["x", 1],\n  ] as const) {\n    draw();\n  }\n});';
    expect(drawsInLoop(header)).toEqual([5]);
  });

  it("RQC-5 no component test of the folder searches the whole page once for each kind (INC-1944)", () => {
    const found = componentTests().flatMap((file) =>
      pageSearchesInKindLoop(readFileSync(file, "utf8")).map((line) => `${file}:${line}`),
    );
    expect(found).toEqual([]);
  });

  it("RQC-6 the census finds a planted whole-page search in a loop over the kinds and passes the row's own", () => {
    const loop = (body: string) =>
      `for (const event of MATRIX_ANSWER.events) {\n  ${body}\n}\nscreen.getByTestId("after");`;
    expect(pageSearchesInKindLoop(loop('control("switch", name);'))).toEqual([2]);
    expect(pageSearchesInKindLoop(loop('screen.getAllByRole("switch", { name });'))).toEqual([2]);
    expect(pageSearchesInKindLoop(loop("kindRows()(event.event);"))).toEqual([2]);
    expect(pageSearchesInKindLoop(loop('within(rowOf(event.event)).getByRole("switch");'))).toEqual(
      [],
    );
    expect(
      pageSearchesInKindLoop('[...MATRIX_ANSWER.events.map((event) => control("x", event))];'),
    ).toEqual([1]);
    expect(
      pageSearchesInKindLoop(
        "for (const event of MATRIX_ANSWER.events)\n  first(event.event);\nfirst(a);",
      ),
    ).toEqual([2]);
  });
});
