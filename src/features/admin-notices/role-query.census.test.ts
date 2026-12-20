import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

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
});
