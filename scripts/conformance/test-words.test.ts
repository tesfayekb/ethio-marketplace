import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { en } from "../../src/i18n/locales/en";
import { report, TREE_SCAN_MS } from "./kit";
import { countForms, findInText, matchers, testWords } from "./test-words";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SELF = "scripts/conformance/test-words.test.ts";
const catalog = en as unknown as Readonly<Record<string, string>>;

describe("test words: a test's copy of a count message is a form the catalogue gives", () => {
  it(
    "CF-TW-1 no test file holds a count message filled against its form",
    () => {
      expect(report(testWords(ROOT, catalog, [SELF]))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-TW-2 planted: the wrong fillings are found with file and line, titles and right forms are not", () => {
    const forms = [
      { key: "x.contacts", one: "{count} contact", other: "{count} contacts" },
      { key: "x.saves", one: "{count} save", other: "{count} saves" },
    ];
    expect(
      countForms({ "x.a.one": "{count} a", "x.a.other": "{count} as", "x.b.one": "b" }),
    ).toEqual([{ key: "x.a", one: "{count} a", other: "{count} as" }]);
    const planted = [
      'test("SVF-1 saves the blob", () => {',
      '  expect(a).toHaveText("1 contacts");',
      '  expect(b).toHaveText("3 save");',
      '  expect(c).toHaveText("1 contact");',
      '  expect(d).toHaveText("3 saves");',
      "});",
    ].join("\n");
    const found = findInText("e2e/planted.spec.ts", planted, matchers(forms));
    expect(found.map(({ file, line, what }) => `${file}:${line} ${what}`)).toEqual([
      'e2e/planted.spec.ts:2 x.contacts.other: "1 contacts"',
      'e2e/planted.spec.ts:3 x.saves.one: "3 save"',
    ]);
  });
});
