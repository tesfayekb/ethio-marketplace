import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1946 — A STAFF ACTION THAT FAILS IS NOTED. A console that draws its own line for a failed save,
 * export or decision hands the failure to `noteFailure` (src/components/shell/failure-reason.ts): one
 * console line, and one error report when the server failed. Two rules over every staff screen:
 *  - no staff file writes a failure to the console by itself;
 *  - a catch that reads a cancelled second factor (`stepUpAbortKey`) notes what is left.
 */
const HOMES = ["src/features", "src/routes"];
const STAFF = /^src\/(?:features\/admin(?:-[a-z]+)?\/|routes\/admin)/;

/** Private lists: the failed call can carry a word of the list, so nothing of it is logged or sent. */
const PRIVATE_LISTS: ReadonlySet<string> = new Set([
  "src/features/admin-safety/age-phrases.tsx",
  "src/features/admin-safety/test-set-acts.tsx",
  "src/features/admin-safety/test-set-import.tsx",
  "src/features/admin-safety/words-page.tsx",
]);

type File = { name: string; text: string };

/** The block that opens at `from` (just past its brace), strings and comments left as they are. */
function block(text: string, from: number): string {
  let depth = 1;
  let at = from;
  while (at < text.length && depth > 0) {
    if (text[at] === "{") depth += 1;
    if (text[at] === "}") depth -= 1;
    at += 1;
  }
  return text.slice(from, at);
}

/** A console call with a second argument, or one that reads the failure into its line. */
const LOGGED = /console\.(?:warn|error)\(\s*(?:[^()]*,|[^;]*(?:errorText|\.message))/;
const CATCH = /catch\s*\(\s*\(?\w+(?:: unknown)?\)?\s*(?:=>\s*)?\{/g;

function residue(files: readonly File[]): string[] {
  const found: string[] = [];
  for (const { name, text } of files) {
    if (LOGGED.test(text)) found.push(`console ${name}`);
    if (PRIVATE_LISTS.has(name)) continue;
    for (const match of text.matchAll(CATCH)) {
      const body = block(text, match.index + match[0].length);
      if (body.includes("stepUpAbortKey(") && !body.includes("noteFailure("))
        found.push(`catch ${name}:${text.slice(0, match.index).split("\n").length}`);
    }
  }
  return found;
}

describe("a failed staff action is noted (INC-1946)", () => {
  const files = walkFiles(HOMES, { ext: ["ts", "tsx"], skipTests: true })
    .filter((file) => STAFF.test(file))
    .map((name) => ({ name, text: readFileSync(name, "utf8") }));

  it(
    "FAC-1 no staff screen logs a failure by itself, and every catch past the second factor notes it",
    () => {
      expect(files.length).toBeGreaterThan(0);
      expect(residue(files)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("FAC-2 planted: a console line of its own and a catch that notes nothing are each refused; the noted one passes", () => {
    const page = (body: string) =>
      `try {\n  await save();\n} catch (error) {\n  const abort = stepUpAbortKey(error);\n  ${body}\n}`;
    const planted: File[] = [
      { name: "a.tsx", text: 'console.warn("[x] unmapped refusal", text);' },
      { name: "b.tsx", text: "console.error(`[x] failed ${errorText(error)}`);" },
      { name: "c.tsx", text: page("setProblem(abort);") },
      { name: "d.tsx", text: page('noteFailure("[x] save failed", error);') },
      { name: "e.tsx", text: "console.warn(`[roles] missing help line (key: ${key})`);" },
    ];
    expect(residue(planted)).toEqual(["console a.tsx", "console b.tsx", "catch c.tsx:3"]);
  });

  it("FAC-3 a private list that no longer reads a second factor leaves the list", () => {
    const stale = [...PRIVATE_LISTS].filter(
      (name) => !files.some((file) => file.name === name && file.text.includes("stepUpAbortKey(")),
    );
    expect(stale).toEqual([]);
  });
});
