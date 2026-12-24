import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { visitTs } from "../../../scripts/conformance/kit";

/**
 * L5A2 (ruling 3) — A PLAIN LIST'S FIRST PAINT CARRIES OF THE FIND BAR ITS TWO BUTTONS ALONE.
 * The census walks the static value imports (type-only imports are erased; `import()` is the
 * on-demand border) from the feed, from the list pages' bar and from the module that draws the
 * two buttons, and fails when
 * the walk reaches a module of the on-demand part: the chips, the filter row, the switch, the
 * sheet kit, the part itself with its parts, the area line, the reads or the rows.
 *
 * One module of the ruling's list is the feed's own since before this lane: the one failure
 * notice, which the feed's error block draws and every page's entry carries (DEC-464). The feed
 * may import it; its bar and the two buttons' module may not.
 */
const ON_DEMAND = [
  "src/components/shell/filter-chips.tsx",
  "src/components/shell/filter-row.tsx",
  "src/components/ui/switch.tsx",
  "src/components/ui/sheet.tsx",
  "src/components/marketplace/feed-find.tsx",
  "src/components/marketplace/find-parts.tsx",
  "src/components/marketplace/filter-sheet.tsx",
  "src/components/marketplace/sort-sheet.tsx",
  "src/components/marketplace/area-line.tsx",
  "src/features/feed/find-reads.ts",
  "src/features/feed/find-rows.ts",
] as const;
const NOTICE = "src/components/shell/failure-notice.tsx";
const FEED = "src/components/marketplace/feed.tsx";
const BAR = "src/components/marketplace/feed-find-bar.tsx";
const BUTTONS = "src/components/marketplace/find-buttons.tsx";
const ENDINGS = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"];

function resolve(specifier: string, from: string): string | null {
  const base = specifier.startsWith("@/")
    ? join("src", specifier.slice(2))
    : specifier.startsWith(".")
      ? join(dirname(from), specifier)
      : null;
  if (base === null) return null;
  for (const ending of ENDINGS) {
    const candidate = `${base}${ending}`;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

/** The modules a file imports by value, statically: what rides in the same download. */
function valueImports(file: string): string[] {
  const found: string[] = [];
  visitTs(file, (statement, source) => {
    if (statement.parent !== source) return;
    let specifier: ts.Expression | undefined;
    if (ts.isImportDeclaration(statement)) {
      const clause = statement.importClause;
      const names = clause?.namedBindings;
      const typesOnly =
        clause?.isTypeOnly === true ||
        (clause !== undefined &&
          clause.name === undefined &&
          names !== undefined &&
          ts.isNamedImports(names) &&
          names.elements.every((element) => element.isTypeOnly));
      if (!typesOnly) specifier = statement.moduleSpecifier;
    } else if (ts.isExportDeclaration(statement) && !statement.isTypeOnly) {
      specifier = statement.moduleSpecifier;
    }
    if (specifier === undefined || !ts.isStringLiteral(specifier)) return;
    const target = resolve(specifier.text, file);
    if (target !== null) found.push(target);
  });
  return found;
}

/** Every module reached from `root`, each with the module that led to it. */
function closure(root: string): Map<string, string | null> {
  const reached = new Map<string, string | null>([[root, null]]);
  const queue = [root];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    for (const next of valueImports(file)) {
      if (reached.has(next)) continue;
      reached.set(next, file);
      queue.push(next);
    }
  }
  return reached;
}

function chainTo(reached: Map<string, string | null>, file: string): string {
  const chain = [file];
  for (let at = reached.get(file); at !== null && at !== undefined; at = reached.get(at))
    chain.push(at);
  return chain.reverse().join(" -> ");
}

describe("a plain list's first paint (L5A2, ruling 3)", () => {
  it("FWIR-32 neither the feed nor its bar with its two buttons reaches a module of the bar's on-demand part by a static import; the bar does not reach the failure notice", () => {
    for (const file of [...ON_DEMAND, NOTICE, FEED, BAR, BUTTONS])
      expect(existsSync(file)).toBe(true);
    const feed = closure(FEED);
    const buttons = closure(BAR);
    // The walk is real: the feed reaches its bar, the bar its buttons and the find's address.
    expect(feed.has(BAR)).toBe(true);
    expect(buttons.has(BUTTONS)).toBe(true);
    expect(buttons.has("src/features/feed/find-address.ts")).toBe(true);
    expect(feed.size).toBeGreaterThan(buttons.size);
    const findings = [
      ...ON_DEMAND.filter((file) => feed.has(file)).map((file) => chainTo(feed, file)),
      ...[...ON_DEMAND, NOTICE]
        .filter((file) => buttons.has(file))
        .map((file) => chainTo(buttons, file)),
    ];
    expect(findings).toEqual([]);
    // The feed's own notice is its one direct import, not a path through the bar.
    expect(feed.get(NOTICE)).toBe(FEED);
  });

  it("APX-8 the ad's detail reaches the approximate price's part by a static import, and through it neither the rates read with its shapes nor the feed's placeholder: the read is the part's one import() (ruling 5)", () => {
    const DETAIL = "src/features/posting/preview/listing-detail.tsx";
    const PART = "src/features/ad-page/approx-price.tsx";
    const READS = "src/features/feed/find-reads.ts";
    const KEPT_OUT = [
      READS,
      "src/lib/schemas/find-reads.ts",
      "src/components/marketplace/feed-fallback.tsx",
    ];
    for (const file of [DETAIL, PART, ...KEPT_OUT]) expect(existsSync(file)).toBe(true);
    const detail = closure(DETAIL);
    expect(detail.get(PART)).toBe(DETAIL);
    expect(
      KEPT_OUT.filter((file) => detail.has(file)).map((file) => chainTo(detail, file)),
    ).toEqual([]);
    const source = readFileSync(PART, "utf8");
    expect(source.match(/import\(/g)).toHaveLength(1);
    expect(source).toContain('import("@/features/feed/find-reads")');
  });

  it("FWIR-32b the walk sees a planted static import and ignores a type-only one", () => {
    const planted = closure("src/components/marketplace/feed-find.tsx");
    expect(planted.has("src/components/marketplace/area-line.tsx")).toBe(true);
    expect(planted.has("src/features/feed/find-reads.ts")).toBe(true);
    // The list pages' bar names feed-find.tsx and find-parts.tsx for their types and by import() only.
    const source = readFileSync(BAR, "utf8");
    expect(source).toContain('import type { FeedFindProps } from "./feed-find";');
    expect(source).toContain('import("./feed-find")');
    expect(closure(BAR).has("src/components/marketplace/feed-find.tsx")).toBe(false);
  });
});
