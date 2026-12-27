import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1757 — A LIST THAT LEAVES ROWS OUT SAYS SO ABOVE IT. The operator could not find his closed
 * request: Closed was a choice inside Filters. In the staff inbox, a filter whose first choice
 * leaves out finished work (open or closed, checked or not) is the ListScope above the list, never
 * a select of the Filters panel. It reads each filter's `chipKey`: a filter of a finished state
 * under another key is missed.
 */
const FINISHED =
  /chipKey:\s*"(?:state|checked|closed|done|reviewed)"[\s\S]*?allLabel:\s*t\("([^"]+)"\)/g;
/** The first choice that leaves nothing out. */
const EVERY_ROW = "admin.inbox.all";

export function hiddenScopes(text: string): string[] {
  return [...text.matchAll(FINISHED)].flatMap(([, first]) =>
    first === undefined || first === EVERY_ROW ? [] : [first],
  );
}

const FOLDER = "src/features/admin-inbox";
const files = walkFiles([FOLDER], { ext: ["ts", "tsx"], skipTests: true }).map((path) =>
  relative(FOLDER, path),
);

describe("what an inbox list opens on is said above it (INC-1757)", () => {
  it("LSC-1 no filter of the inbox hides finished rows by its first choice", () => {
    expect(
      files.flatMap((name) =>
        hiddenScopes(readFileSync(`${FOLDER}/${name}`, "utf8")).map((first) => `${name}: ${first}`),
      ),
    ).toEqual([]);
    const uses = files.filter((name) =>
      /<ListScope\b/.test(readFileSync(`${FOLDER}/${name}`, "utf8")),
    );
    expect(uses.sort()).toEqual([
      "decision-scope.tsx",
      "drafts-page.tsx",
      "holds-page.tsx",
      "suggested-table.tsx",
      "support-page.tsx",
    ]);
  });

  it("LSC-2 the filter as it stood is found; one whose first choice is All is not", () => {
    const filter = (first: string) => `chipKey: "state", options: [], allLabel: t("${first}"),`;
    expect(hiddenScopes(filter("admin.inbox.support.filter.open"))).toEqual([
      "admin.inbox.support.filter.open",
    ]);
    expect(hiddenScopes(filter(EVERY_ROW))).toEqual([]);
  });
});
