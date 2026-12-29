import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import { i18nStandIn } from "./i18n-stand-in";
import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * L11b — ONE STAND-IN for the translation hook in tests (src/test/i18n-stand-in.ts). A test that
 * writes its own `tv` (a `tv:` property, a `tv` variable or a `tv` method) bypasses the real reader
 * with values, so a placeholder fault would pass the test and fail a screen; this census refuses
 * it in every test file under src/, the stand-in itself excepted. No allowlist.
 */

const STAND_IN = "src/test/i18n-stand-in.ts";
const TEST_FILE = /\.test\.tsx?$/;

/** The hand-made `tv`s of one test file, as `line: text`. */
export function handMadeTvOf(name: string, path: string, text?: string): string[] {
  if (name === STAND_IN) return [];
  const found: string[] = [];
  visitTs(
    path,
    (node, source) => {
      const named =
        ((ts.isPropertyAssignment(node) || ts.isMethodDeclaration(node)) &&
          node.name.getText() === "tv") ||
        (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "tv");
      if (!named) return;
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      found.push(`${line}: ${node.getText().split("\n")[0]}`);
    },
    text,
  );
  return found;
}

function scan(root: string, base: string): Map<string, string[]> {
  const files = new Map<string, string[]>();
  for (const path of walkFiles([root], { ext: ["ts", "tsx"] })) {
    if (!TEST_FILE.test(path)) continue;
    const name = relative(base, path).split("\\").join("/");
    const made = handMadeTvOf(name, path);
    if (made.length > 0) files.set(name, made);
  }
  return files;
}

let planted: string | null = null;
afterEach(() => {
  if (planted !== null) rmSync(planted, { recursive: true, force: true });
  planted = null;
});

describe("translation-hook stand-in census (L11b)", () => {
  it(
    "ISC-1 no test file under src/ writes its own tv; every stand-in goes through i18nStandIn",
    () => {
      expect(Object.fromEntries(scan("src", "."))).toEqual({});
    },
    TREE_SCAN_MS,
  );

  it("ISC-2 a planted hand-made tv fails; a test through i18nStandIn passes", () => {
    planted = mkdtempSync(join(tmpdir(), "i18n-stand-in-"));
    const write = (name: string, text: string) => {
      const path = join(planted as string, name);
      mkdirSync(join(path, ".."), { recursive: true });
      writeFileSync(path, text);
    };
    write(
      "src/hand.test.tsx",
      'vi.mock("@/i18n", () => ({ useI18n: () => ({ t: (k: string) => k, tv: (k: string) => k }) }));\n',
    );
    write("src/variable.test.ts", "const tv = (k: string) => k;\nexport { tv };\n");
    write(
      "src/shared.test.tsx",
      'import { i18nStandIn } from "@/test/i18n-stand-in";\nvi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn() }) }));\n',
    );
    write("src/screen.tsx", "export const words = { tv: (k: string) => k };\n");
    expect([...scan(join(planted, "src"), planted).keys()].sort()).toEqual([
      "src/hand.test.tsx",
      "src/variable.test.ts",
    ]);
  });

  it("ISC-3 a mark is answered as written; a catalogue's text is still judged", () => {
    const marks = i18nStandIn((key) => (key === "x.filled" ? `${key}:{n}` : `T(${key})`));
    expect(marks.t("x.plain" as never)).toBe("T(x.plain)");
    expect(marks.tv("x.plain" as never, { unnamed: 1 })).toBe("T(x.plain)");
    expect(marks.tv("x.filled" as never, { n: "7" })).toBe("x.filled:7");
    const texts = i18nStandIn({ "x.text": "Seen {n}" });
    expect(texts.tv("x.text" as never, { n: 3 })).toBe("Seen 3");
    expect(() => texts.tv("x.text" as never, {})).toThrow(/no value for \{n\}/);
    expect(() => texts.tv("x.text" as never, { n: 3, extra: 1 })).toThrow(/has no \{extra\}/);
  });
});
