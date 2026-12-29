import { readFileSync } from "node:fs";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../../../scripts/conformance/kit";
import { ownValue } from "@/lib/own-key";

/**
 * Lane LRT, item 1 (ruling 1, B2) — NCG, EVERY TEXT REACHES THE TRANSLATOR THROUGH ITS MAKER.
 *
 * What the translator is told about a text is written in one place per kind: `uiItemOf`
 * (bulk-collect.ts) gives an interface text its note and the screens it is used on; `entityItemOf`
 * (name-context.ts) gives a name its key with its field and its place in the catalogue. An item
 * built by hand anywhere else travels on bare words — "Roast Level" was once translated as the
 * grade of a snack.
 *
 * The census reads every file under src (tests excepted) that names a sender of the route's
 * items — `aiTranslate`, `aiTranslateEntities`, `aiTranslateAgain`, their hooks, or the items' types — and finds:
 *   - an object written with `key` and `source` outside the two makers (a hand-built item, whether
 *     it is pushed onto a run's list or handed straight to a hook);
 *   - an element of an array handed to a `mutate` / `mutateAsync` that is an object, not a call;
 *   - a value asserted to be a name item (`as AiEntityItem`) outside its maker.
 * No allowance exists: the residue is 0.
 *
 * It MISSES: an item assembled field by field on a variable, and an item built in a file that
 * names no sender and reaches one through a prop (a name item still needs the maker's type mark,
 * so only an interface item could travel that way). Reviews hold those.
 */

/** The makers, each in its one home. */
export const MAKERS: Readonly<Record<string, string>> = {
  uiItemOf: "src/features/admin/translations/bulk-collect.ts",
  entityItemOf: "src/features/admin/translations/name-context.ts",
};

const SENDERS =
  /\b(?:aiTranslate|aiTranslateEntities|aiTranslateAgain|useAiTranslate|useAiTranslateEntities|useAiTranslateAgain|AiTranslateItem|AiEntityItem)\b/;

export interface Finding {
  file: string;
  line: number;
  what: string;
}

function propertyNames(node: ts.ObjectLiteralExpression): Set<string> {
  const names = new Set<string>();
  for (const property of node.properties) {
    const name = property.name;
    if (name !== undefined && (ts.isIdentifier(name) || ts.isStringLiteral(name)))
      names.add(name.text);
  }
  return names;
}

/** Whether `node` stands inside the maker this file is the home of. */
function insideMaker(node: ts.Node, file: string): boolean {
  for (let up: ts.Node | undefined = node.parent; up !== undefined; up = up.parent) {
    if (ts.isFunctionDeclaration(up) && up.name !== undefined)
      return ownValue(MAKERS, up.name.text) === file;
  }
  return false;
}

/** The hand-built items of one file; none for a file that names no sender. */
export function handBuiltItems(file: string, text: string): Finding[] {
  if (!SENDERS.test(text)) return [];
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      const at = () => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (ts.isObjectLiteralExpression(node)) {
        const names = propertyNames(node);
        if (names.has("key") && names.has("source") && !insideMaker(node, file))
          findings.push({ file, line: at(), what: "an item written by hand" });
        return;
      }
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        /^mutate(?:Async)?$/.test(node.expression.name.text)
      ) {
        const first = node.arguments[0];
        if (first !== undefined && ts.isArrayLiteralExpression(first))
          for (const element of first.elements)
            if (ts.isObjectLiteralExpression(element) && !propertyNames(element).has("source"))
              findings.push({ file, line: at(), what: "an object handed straight to a hook" });
        return;
      }
      if (
        ts.isAsExpression(node) &&
        ts.isTypeReferenceNode(node.type) &&
        node.type.typeName.getText(source) === "AiEntityItem" &&
        !insideMaker(node, file)
      )
        findings.push({ file, line: at(), what: "a value asserted to be a name item" });
    },
    text,
  );
  return findings;
}

describe("NCG — every text reaches the translator through its maker", () => {
  it(
    "NCG-1 no file under src builds an item by hand: each comes from uiItemOf or entityItemOf, and the four senders call them",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      const read = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));
      const senders = files.filter((file) => SENDERS.test(read.get(file) ?? ""));
      // The census found the senders: an empty reading would pass everything.
      expect(senders).toEqual(
        expect.arrayContaining([
          "src/features/admin/translations/again-bar.tsx",
          "src/features/admin/translations/ai-bulk-bar.tsx",
          "src/features/admin/translations/bulk-collect.ts",
          "src/features/admin/translations/data-scope.tsx",
          "src/features/admin/translations/name-context.ts",
          "src/features/admin/translations/strings-page.tsx",
          "src/features/admin/translations/translations-service.ts",
          "src/features/admin/translations/use-translations.ts",
        ]),
      );
      const residue = senders.flatMap((file) => handBuiltItems(file, read.get(file) ?? ""));
      expect(residue).toEqual([]);

      // Each maker is written in its home, and the bulk runs and the rows' buttons call them.
      for (const [maker, home] of Object.entries(MAKERS))
        expect(read.get(home), home).toContain(`export function ${maker}(`);
      const calls = (file: string, call: RegExp) => expect(read.get(file), file).toMatch(call);
      calls("src/features/admin/translations/bulk-collect.ts", /items\.push\(uiItemOf\(/);
      calls("src/features/admin/translations/strings-page.tsx", /mutateAsync\(\[uiItemOf\(/);
      calls("src/features/admin/translations/name-catalogue.ts", /entityItemOf\(row, catalogue/);
      calls("src/features/admin/translations/bulk-collect.ts", /rows\.map\(make\)/);
      calls("src/features/admin/translations/bulk-collect.ts", /page\.items\.map\(make\)/);
      calls("src/features/admin/translations/again-bar.tsx", /await pageUi\(/);
      calls("src/features/admin/translations/again-bar.tsx", /await pageEntities\(/);
      calls("src/features/admin/translations/data-scope.tsx", /mutateAsync\(\[make\(row\)\]\)/);
    },
    TREE_SCAN_MS,
  );

  it("NCG-2 a planted hand-built name item and a planted hand-built interface item are each refused; the makers' own and a made item are not", () => {
    const name = [
      'import { useAiTranslateEntities } from "./use-translations";',
      "export function Planted({ row }: { row: Row }) {",
      "  const ai = useAiTranslateEntities(row.lang);",
      "  return ai.mutateAsync([",
      "    { key: `${row.type}:${row.id}`, source: row.source, type: row.type, id: row.id, field: row.field },",
      "  ]);",
      "}",
    ].join("\n");
    expect(handBuiltItems("src/planted/name.tsx", name)).toEqual([
      { file: "src/planted/name.tsx", line: 5, what: "an item written by hand" },
    ]);

    const text = [
      'import type { AiTranslateItem } from "./translations-service";',
      "export function plantedRun(rows: Row[]) {",
      "  const items: AiTranslateItem[] = [];",
      "  for (const row of rows) items.push({ key: row.key, source: row.source });",
      "  return items;",
      "}",
    ].join("\n");
    expect(handBuiltItems("src/planted/text.ts", text)).toEqual([
      { file: "src/planted/text.ts", line: 4, what: "an item written by hand" },
    ]);

    // The type mark's door: a value asserted to be a name item outside its maker.
    const asserted = [
      'import type { AiEntityItem } from "./translations-service";',
      "export const planted = (value: unknown) => value as AiEntityItem;",
    ].join("\n");
    expect(handBuiltItems("src/planted/asserted.ts", asserted)).toEqual([
      { file: "src/planted/asserted.ts", line: 2, what: "a value asserted to be a name item" },
    ]);

    // An object that is no item, handed straight to a sender's hook.
    const bare = [
      'import { useAiTranslate } from "./use-translations";',
      "export const planted = (ai: ReturnType<typeof useAiTranslate>, row: Row) =>",
      "  ai.mutateAsync([{ ...row }]);",
    ].join("\n");
    expect(handBuiltItems("src/planted/bare.ts", bare)).toEqual([
      { file: "src/planted/bare.ts", line: 3, what: "an object handed straight to a hook" },
    ]);

    // A maker's own object in its own home, and an item a maker made, are not findings; the same
    // maker's name in another file is no home.
    const maker = [
      'import type { AiTranslateItem } from "./translations-service";',
      "export function uiItemOf(row: Row): AiTranslateItem {",
      "  return { key: row.key, source: row.source };",
      "}",
    ].join("\n");
    expect(handBuiltItems(ownValue(MAKERS, "uiItemOf") ?? "", maker)).toEqual([]);
    expect(handBuiltItems("src/planted/second-maker.ts", maker)).toHaveLength(1);
    const made = [
      'import { useAiTranslate } from "./use-translations";',
      'import { uiItemOf } from "./bulk-collect";',
      "export const press = (ai: ReturnType<typeof useAiTranslate>, row: Row) =>",
      "  ai.mutateAsync([uiItemOf(row, undefined)]);",
    ].join("\n");
    expect(handBuiltItems("src/planted/made.ts", made)).toEqual([]);
    // A file that names no sender is not read at all.
    expect(
      handBuiltItems("src/planted/other.ts", "export const x = { key: 1, source: 2 };"),
    ).toEqual([]);
  });
});
