import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-2000 — SPS, ONE READER OF THE SHOWN PAGE'S PARAMETERS. The router's location is the next page's
 * from the moment a navigation starts, so a part of the page still drawn that reads its parameters
 * there answers for a page that is not there yet (a filtered list once showed every ad while an ad
 * opened from it). `useShownSearch` (use-shown-pathname.ts) is the one reader; this census fails on a
 * module that reads the parameters, or their text, out of the router's state by itself. It MISSES a
 * location handed to a helper first. The browser's own `window.location`, a route's `beforeLoad` and a
 * route's own `useSearch` (the committed page's) are not the state.
 */
const HOME = "src/components/shell/use-shown-pathname.ts";
/** The readers of the address a person is GOING to, on purpose; neither draws a shown page's parameters. */
const GOING_TO = [
  // the acceptance gate judges where a signed-in person is going, and draws nothing
  "src/features/legal/legal-gate.tsx",
  // the sign-in landing reads its own address once, on the server's render too (INC-894)
  "src/routes/auth_.callback.tsx",
];

/** The places in a file's text that read the parameters out of the router's state. */
export function stateSearchReads(text: string): string[] {
  const found: string[] = [];
  for (const [call] of text.matchAll(/useRouterState\(\{\s*select:[\s\S]*?\n?\s*\}\)/g))
    found.push(...(call.match(/\blocation\.search(?:Str)?\b/g) ?? []));
  for (const [call] of text.matchAll(/useLocation\(\{\s*select:[^\n]*\}\)/g))
    found.push(...(call.match(/\.search(?:Str)?\b/g) ?? []));
  return found;
}

describe("SPS the shown page's parameters", () => {
  it(
    "SPS-1 no module but the one reader takes the parameters from the router's location",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      expect(files).toContain(HOME);
      const readers = files.filter(
        (path) => stateSearchReads(readFileSync(path, "utf8")).length > 0,
      );
      expect(readers).toEqual([HOME, ...GOING_TO].sort());
    },
    TREE_SCAN_MS,
  );

  it("SPS-2 a planted reader is found in each form, and the pathname's or the browser's own is not", () => {
    expect(
      stateSearchReads(
        "const v = useRouterState({\n  select: (s) => (s.location.search as X).view,\n});",
      ),
    ).toHaveLength(1);
    expect(stateSearchReads("const v = useLocation({ select: (at) => at.search });")).toHaveLength(
      1,
    );
    expect(
      stateSearchReads("const v = useRouterState({ select: (s) => s.location.searchStr });"),
    ).toHaveLength(1);
    expect(
      stateSearchReads(
        "const p = useRouterState({ select: (s) => s.location.pathname });\nwindow.location.search;",
      ),
    ).toEqual([]);
  });
});
