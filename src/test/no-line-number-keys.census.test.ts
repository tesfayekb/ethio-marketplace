import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1379 — NO ALLOWANCE KEYED BY A LINE NUMBER. An allowance names its place by file and scope or
 * text (the placed-key grammar, INC-1293), never by a line number that moves with every edit. This
 * census reads every test under src/ (`*.test.ts`, `*.test.tsx`), takes each line shaped
 * `key | reason | until` (until a date, an INC, a DEC or `permanent`) and refuses a key ending
 * `:<digits>`. The kit's own allowlist-keys census (scripts/conformance/kit.test.ts, CF-KIT-8)
 * judges the allowlist files under scripts/; this one judges the allowlists held inside tests.
 */
const ALLOWANCE =
  /^\s*["'`]?\s*([^|"'`]+?)\s+\|\s+.+\s+\|\s+(?:INC-\d+|DEC-\d+|\d{4}-\d{2}-\d{2}|permanent)\s*["'`]?,?\s*$/;
const LINE_NUMBER = /:\d+$/;

type Key = { file: string; key: string };

/** Every allowance key held in the given test files. */
export function allowanceKeys(files: string[]): Key[] {
  const keys: Key[] = [];
  for (const path of files) {
    const file = relative(process.cwd(), path).split("\\").join("/");
    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const match = ALLOWANCE.exec(line);
      if (match?.[1] !== undefined) keys.push({ file, key: match[1].trim() });
    }
  }
  return keys;
}

export function lineNumberKeys(keys: Key[]): string[] {
  return keys.filter(({ key }) => LINE_NUMBER.test(key)).map(({ file, key }) => `${file}: ${key}`);
}

describe("no allowance held in a test is keyed by a line number (INC-1379)", () => {
  it("NLK-1 every allowance key inside a src/ test names its place by file and scope or text", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"] }).filter((path) =>
      /\.test\.tsx?$/.test(path),
    );
    const keys = allowanceKeys(files);
    const holders = new Set(keys.map(({ file }) => file));
    console.log(
      `[no-line-number-keys] tests read: ${files.length}; allowlists: ${holders.size}; keys: ${keys.length}`,
    );
    expect(holders.size).toBeGreaterThan(0);
    expect(lineNumberKeys(keys)).toEqual([]);
  });

  it("NLK-2 the census names a planted key ending in a line number and passes a placed key", () => {
    const dir = "node_modules/.cache/nlk-2";
    const file = `${dir}/nlk-planted.test.ts`;
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        file,
        [
          "export const PLANTED = `",
          // Joined at run time, so this file's own text holds no planted key.
          ["src/x.ts", ":12 | a line number | 2027-01-01"].join(""),
          "src/x.ts#readThing::if (error) throw error; | a placed key | INC-1",
          "src/y.tsx (2) | a counted file | DEC-2",
          "`;",
          "",
        ].join("\n"),
      );
      const keys = allowanceKeys([file]);
      expect(keys.map(({ key }) => key)).toEqual([
        "src/x.ts:12",
        "src/x.ts#readThing::if (error) throw error;",
        "src/y.tsx (2)",
      ]);
      expect(lineNumberKeys(keys)).toEqual([`${file}: src/x.ts:12`]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
