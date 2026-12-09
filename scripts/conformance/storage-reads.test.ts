import { describe, expect, it } from "vitest";

import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

import { TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * Cursor stage 2 B6 (DEC-611) — THE ONE SERVER READ OF A STORED OBJECT'S BYTES. The storage mechanism
 * `src/server/media/storage.ts` holds `readObject`, with its ceiling, its deadline and its typed failures;
 * no other file of `src/` or `scripts/` calls the storage API's `download`. A second reader would skip the
 * ceiling or the deadline. Proven on a planted bypass through the same function.
 */

/** The one file that may call the storage API's `download`: the mechanism's own. */
export const READERS: readonly string[] = ["src/server/media/storage.ts"];

/** Every call of `<…>.storage.from(…).download(` in `text`, with its line. */
export function downloadCalls(file: string, text: string): number[] {
  const lines: number[] = [];
  visitTs(
    file,
    (node, source) => {
      if (!ts.isCallExpression(node)) return;
      const callee = node.expression;
      if (
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === "download" &&
        /\bstorage\b/.test(callee.expression.getText(source))
      )
        lines.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
    },
    text,
  );
  return lines;
}

function sourceFiles(root: string): Map<string, string> {
  const files = new Map<string, string>();
  for (const file of walkFiles([join(root, "src"), join(root, "scripts")], {
    ext: ["ts", "tsx", "mjs"],
    skipTests: true,
    skip: /integrations/,
  }))
    files.set(
      file
        .slice(root.length + 1)
        .split("\\")
        .join("/"),
      readFileSync(file, "utf8"),
    );
  return files;
}

export function readerFindings(files: Map<string, string>): string[] {
  const findings: string[] = [];
  for (const [file, text] of files) {
    if (READERS.includes(file)) continue;
    for (const line of downloadCalls(file, text)) findings.push(`${file}:${String(line)}`);
  }
  return findings.sort();
}

describe("the one server read of a stored object (DEC-611)", () => {
  it("CF-STORAGE-READ-1 a planted storage download outside the mechanism is refused", () => {
    const planted = new Map([
      [
        "src/server/jobs/planted.ts",
        'export async function f(s: any) {\n  return s.storage.from("listing-photos").download("k");\n}\n',
      ],
    ]);
    expect(readerFindings(planted)).toEqual(["src/server/jobs/planted.ts:2"]);
  });

  it("CF-STORAGE-READ-2 a call that reads through readObject, or a download that is not storage's, passes", () => {
    const planted = new Map([
      ["src/server/jobs/ok.ts", 'readObject(service, "default", "k", 10);\nfile.download("k");\n'],
    ]);
    expect(readerFindings(planted)).toEqual([]);
  });

  it(
    "CF-STORAGE-READ-3 the tree: no file outside the mechanism downloads a stored object, and the mechanism does",
    () => {
      const files = sourceFiles(process.cwd());
      expect(readerFindings(files)).toEqual([]);
      for (const file of READERS)
        expect(downloadCalls(file, files.get(file) ?? "").length).toBeGreaterThan(0);
    },
    TREE_SCAN_MS,
  );
});
