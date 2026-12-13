import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";

import { TABS } from "./safety-tabs";

type Catalog = Readonly<Record<string, string>>;
type Tab = Readonly<{ id: string; purpose: string }>;

/** INC-1606 — every tab's purpose key in every language's catalog. */
function missingWords(tabs: readonly Tab[], catalogs: Readonly<Record<string, Catalog>>) {
  return tabs.flatMap((tab) =>
    Object.entries(catalogs)
      .filter(([, words]) => !Object.prototype.hasOwnProperty.call(words, tab.purpose))
      .map(([language]) => `${tab.id} ${language}`),
  );
}

/** INC-1606 — every page file of the area draws the tab row, which draws the purpose line. */
function pagesWithoutLine(pages: Readonly<Record<string, string>>) {
  return Object.entries(pages)
    .filter(([, text]) => !text.includes("<SafetyTabs"))
    .map(([path]) => path);
}

const ROOT = process.cwd();
const pagePaths = [
  ...walkFiles(["src/features/admin-safety"], { ext: ["tsx"], skipTests: true }).filter((path) =>
    path.endsWith("-page.tsx"),
  ),
  "src/features/admin-ai/ai-page.tsx",
];
const pages = Object.fromEntries(
  pagePaths.map((path) => [path, readFileSync(join(ROOT, path), "utf-8")]),
);
const catalogs = { en: en as Catalog, am: am as Catalog };

describe("safety purpose census (INC-1606)", () => {
  it("SPC-1 every tab has its purpose words in every language, and a planted tab without them fails", () => {
    expect(missingWords(TABS, catalogs)).toEqual([]);
    expect(
      missingWords([...TABS, { id: "planted", purpose: "admin.safety.purpose.planted" }], catalogs),
    ).toEqual(["planted en", "planted am"]);
  });

  it("SPC-2 every page of the area draws the purpose line, and a planted page without it fails", () => {
    expect(pagePaths.length).toBeGreaterThanOrEqual(TABS.length);
    expect(pagesWithoutLine(pages)).toEqual([]);
    expect(pagesWithoutLine({ ...pages, "planted-page.tsx": "export function P() {}" })).toEqual([
      "planted-page.tsx",
    ]);
  });
});
