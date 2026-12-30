import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { visitTs, walkFiles } from "../../../scripts/conformance/kit";

/**
 * CTC (lane LWM; the operator's rule of 23 Dec, DEC-726) — WHOSE LISTS A SCREEN OFFERS IS SAID AT THE
 * READ. The catalogue is asked by market; a reader that forgets the market offers one country's lists
 * to another. This census reads every non-test file under src/:
 *
 *  - CTC-1: each `useCategoryTree(` call is one of the three kinds, by the form of its argument, and
 *    each file stands on its kind's list below: a MENU offers categories (no argument: the page's own
 *    market's tree, or the posting form's `market:`); a NAME draws categories already chosen
 *    (`named:`), which exist whatever a market offers; a STAFF page takes every market's (`market: null`).
 *  - CTC-2: each client reader of the catalogue that takes a market is given one, or its file is on
 *    the list of readers that draw what an ad already holds.
 */
const MENU = "menu";
const NAME = "name";
const STAFF = "staff";
type Kind = typeof MENU | typeof NAME | typeof STAFF;

const TREE_READERS: Readonly<Record<string, readonly Kind[]>> = {
  "src/components/app-shell.tsx": [NAME],
  "src/components/marketplace/feed.tsx": [NAME],
  "src/components/marketplace/listing-card.tsx": [NAME],
  "src/components/marketplace/search-lines.tsx": [NAME],
  "src/components/shell/ad-crumbs.tsx": [NAME],
  "src/components/shell/app-rail.tsx": [MENU, MENU],
  "src/components/shell/breadcrumbs.tsx": [NAME],
  "src/components/shell/favourite-category.ts": [NAME],
  "src/components/shell/search-matches.tsx": [MENU],
  "src/features/admin-channels/use-channel-names.ts": [STAFF],
  "src/features/admin-listings/listing-page.tsx": [STAFF],
  "src/features/admin-listings/listings-page.tsx": [STAFF],
  "src/features/admin-monetisation/use-monetisation-names.ts": [STAFF],
  "src/features/admin-screening/screening-page.tsx": [STAFF],
  "src/features/admin-search/words-section.tsx": [STAFF],
  "src/features/compare/compare-page.tsx": [NAME],
  "src/features/compare/use-offers-compare.ts": [NAME],
  "src/features/feed/use-feed.ts": [MENU],
  "src/features/my-listings/my-listing-page.tsx": [NAME],
  "src/features/my-listings/my-listings-page.tsx": [MENU, NAME],
  "src/features/posting/wizard.tsx": [MENU, NAME],
  "src/features/saved/save-search-button.tsx": [NAME],
  "src/features/saved/searches-page.tsx": [NAME],
};

/** Readers of one ad's own answers: their words stand whatever a market offers. */
const HOLDS_THE_AD = [
  "src/features/admin-screening/use-screening.ts",
  "src/features/my-listings/my-listing-page.tsx",
];

/** The reader, and where its market stands: an argument's position, or a member of its options. */
const MARKET_READERS = new Map<string, number | "market">([
  ["readPostingSchema", "market"],
  ["readPostingSchemaAnswer", "market"],
  ["loadAttributeOptions", "market"],
  ["readRecentCategories", 0],
  ["useCategoryExamples", 0],
  ["useCatalogFinder", 2],
  ["prefillFromMatches", 4],
  ["useMatchLine", 4],
]);
/** The doors' own modules, where the readers are written. */
const OWN_MODULES = [
  "src/features/posting/posting-service.ts",
  "src/features/posting/attribute-options.ts",
];

function calls(path: string): { name: string; args: ts.NodeArray<ts.Expression> }[] {
  const found: { name: string; args: ts.NodeArray<ts.Expression> }[] = [];
  visitTs(path, (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      found.push({ name: node.expression.text, args: node.arguments });
    }
  });
  return found;
}

function memberOf(arg: ts.Expression | undefined, name: string): ts.Expression | null {
  if (arg === undefined || !ts.isObjectLiteralExpression(arg)) return null;
  for (const property of arg.properties) {
    if (ts.isShorthandPropertyAssignment(property) && property.name.text === name) {
      return property.name;
    }
    if (
      ts.isPropertyAssignment(property) &&
      ts.isIdentifier(property.name) &&
      property.name.text === name
    ) {
      return property.initializer;
    }
  }
  return null;
}

/** The kind a `useCategoryTree(` call says by its own argument; null for a form this census does not know. */
export function kindOf(args: readonly ts.Expression[]): Kind | null {
  if (args.length === 0) return MENU;
  const [scope, more] = args;
  if (scope === undefined || more !== undefined) return null;
  if (memberOf(scope, "named") !== null) return NAME;
  const market = memberOf(scope, "market");
  if (market === null) return null;
  return market.kind === ts.SyntaxKind.NullKeyword ? STAFF : MENU;
}

function gaveMarket(name: string, args: readonly ts.Expression[]): boolean {
  const place = MARKET_READERS.get(name);
  if (typeof place === "number") return args.length > place;
  return args.some((arg) => memberOf(arg, "market") !== null);
}

const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((path) =>
  relative(process.cwd(), path).split("\\").join("/"),
);

describe("the catalogue's readers name whose lists they offer (CTC)", () => {
  it("CTC-1 every reader of the category tree is a menu, a name or a staff page, and stands on its list", () => {
    const found: Record<string, (Kind | null)[]> = {};
    for (const file of files) {
      if (file === "src/features/categories/category-tree.ts") continue;
      const kinds = calls(file)
        .filter((call) => call.name === "useCategoryTree")
        .map((call) => kindOf(call.args));
      if (kinds.length > 0) found[file] = kinds;
    }
    expect(found).toEqual(TREE_READERS);
  });

  it("CTC-2 every read of a form's questions, choices, finder, examples and recent categories is given the market", () => {
    const missing: string[] = [];
    let read = 0;
    for (const file of files) {
      if (OWN_MODULES.includes(file)) continue;
      for (const call of calls(file)) {
        if (!MARKET_READERS.has(call.name)) continue;
        read += 1;
        if (!gaveMarket(call.name, call.args) && !HOLDS_THE_AD.includes(file)) {
          missing.push(`${file}: ${call.name}`);
        }
      }
    }
    expect(missing).toEqual([]);
    expect(read).toBeGreaterThan(10);
  });

  it("CTC-3 a planted call without its market, and a tree read in no known form, are caught", () => {
    const source = ts.createSourceFile(
      "planted.ts",
      "readPostingSchema(id); useCategoryTree(scope); useCategoryTree({ market: null });",
      ts.ScriptTarget.Latest,
      true,
    );
    const planted = source.statements.map(
      (row) => (row as ts.ExpressionStatement).expression as ts.CallExpression,
    );
    expect(planted.map((call) => gaveMarket("readPostingSchema", call.arguments))[0]).toBe(false);
    expect(planted.map((call) => kindOf(call.arguments)).slice(1)).toEqual([null, STAFF]);
  });
});
