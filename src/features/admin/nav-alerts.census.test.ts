import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { navMarkWords } from "@/components/shell/admin-nav-layer";
import type { NavAlertId } from "@/config/panels.types";
import { amBase } from "@/i18n/locales/am-base";
import { enBase } from "@/i18n/locales/en-base";
import { ownValue } from "@/lib/own-key";

import { walkFiles } from "../../../scripts/conformance/kit";
import { ADMIN_NAV_ITEMS } from "./rail-items";

/**
 * INC-1598 — NAR: A MENU MARK IS NEVER DRAWN WITHOUT A TRANSLATED REASON. The census beside
 * nav-alerts.ts judges three things:
 *  - NAR-1: every alert a menu row can carry, and the failed read, has words in the one reader
 *    (`navMarkWords`, src/components/shell/admin-nav-layer.ts), present in the English and the
 *    Amharic base catalogue (the rail draws outside the strings gate);
 *  - NAR-2: no source file but that reader names a mark's key (`admin.nav.alert.*`);
 *  - NAR-3: wherever a mark is built (`alert: true`, or `alertFailed`), its `reason` is built
 *    with it, and only the mark's own drawers draw a mark's test id.
 */
const READER = "src/components/shell/admin-nav-layer.ts";
/** The files that draw a mark: the row's (with its reason beside the name) and the ☰'s. */
const DRAWERS = ["src/components/shell/row-mark.tsx", "src/features/admin/menu-button-marks.tsx"];
const MARK_IDS = /data-testid="(?:rail-alert|rail-alert-failed|menu-alert|menu-alert-failed)"/;
const MARK_KEY = /["'`]admin\.nav\.alert\.[A-Za-z]+["'`]/;

const sources = () =>
  walkFiles(["src"], { ext: ["ts", "tsx"] }).filter(
    (file) => !/\.(?:test|spec)\./.test(file) && !file.startsWith("src/i18n/locales/"),
  );

/** Every object literal that builds a mark without its reason, as `file:line`. */
export function marksWithoutReason(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const names = node.properties.flatMap((property) =>
        property.name !== undefined &&
        (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
          ? [property.name.text]
          : [],
      );
      const raised = node.properties.some(
        (property) =>
          ts.isPropertyAssignment(property) &&
          property.name.getText(source) === "alert" &&
          property.initializer.kind === ts.SyntaxKind.TrueKeyword,
      );
      if ((raised || names.includes("alertFailed")) && !names.includes("reason")) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        found.push(`${file}:${line}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("NAR — every menu mark says its reason in words (INC-1598)", () => {
  it("NAR-1 every alert a menu row carries, and the failed read, has its words in the one reader, in English and Amharic uf:A1.9", () => {
    const all = (items: typeof ADMIN_NAV_ITEMS): NavAlertId[] =>
      items.flatMap((item) => [
        ...(item.alert === undefined ? [] : [item.alert]),
        ...all(item.children ?? []),
      ]);
    const alerts = [...new Set(all(ADMIN_NAV_ITEMS))];
    expect(alerts.sort()).toEqual(["casesOverdue", "jobsAttention", "legalReview"]);
    const keys = [
      ...alerts.map((alert) => navMarkWords({ state: "raised", alert })),
      navMarkWords({ state: "failed" }),
    ];
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys)
      for (const catalog of [enBase, amBase]) {
        const words = ownValue(catalog, key);
        expect(words, key).toBeDefined();
        expect(words, key).not.toBe("");
      }
  });

  it("NAR-2 no source file but the one reader names a mark's key", () => {
    const named = sources().filter((file) => MARK_KEY.test(readFileSync(file, "utf8")));
    expect(named).toEqual([READER]);
  }, 30_000);

  it("NAR-3 a mark is built with its reason, and only the mark's own drawers draw one", () => {
    const files = sources();
    expect(files.flatMap((file) => marksWithoutReason(file, readFileSync(file, "utf8")))).toEqual(
      [],
    );
    expect(files.filter((file) => MARK_IDS.test(readFileSync(file, "utf8"))).sort()).toEqual(
      [...DRAWERS].sort(),
    );
    // The row's drawer draws the reason's line; the ☰'s names its words by the one reader.
    const drawer = readFileSync("src/components/shell/row-mark.tsx", "utf8");
    expect(drawer).toMatch(/data-testid="rail-alert-reason"/);
    // INC-1803: on a narrow row the reason is cut with "…", never drawn over the row's name.
    expect(drawer).toMatch(/"ms-auto min-w-0 truncate ps-2 /);
    expect(readFileSync("src/features/admin/menu-button-marks.tsx", "utf8")).toMatch(
      /navMarkWords\(/,
    );
  }, 30_000);

  it("NAR-4 the finder names a planted mark with no reason, raised or failed, and passes one built with it", () => {
    expect(
      marksWithoutReason("planted.ts", "const a = { alert: true, accessibleLabel: x };"),
    ).toEqual(["planted.ts:1"]);
    expect(
      marksWithoutReason("planted.ts", "const a = {\n  alertFailed: { reason, diagnostic },\n};"),
    ).toEqual(["planted.ts:1"]);
    expect(
      marksWithoutReason(
        "planted.ts",
        "const a = { alert: true, reason };\nconst b = { alertFailed: failed, reason: words };\nconst c = { alert: node.alert };",
      ),
    ).toEqual([]);
  });
});
