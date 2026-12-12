import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1315 (card A3) — ONE READER OF AN ERROR'S STACK. `errorStack` (src/lib/error-text.ts) is the
 * only place that reads a `.stack` property; every other source file under src/ (tests aside)
 * calls it. Each exception names its file, the line's exact text and its reason; a listed line the
 * tree no longer holds fails as stale.
 */
const HOME = "src/lib/error-text.ts";

export const EXCEPTIONS: readonly { file: string; text: string; reason: string }[] = [
  {
    file: "src/server.ts",
    text: 'error instanceof Error ? (error.stack ?? "").split("\\n").slice(1, 4).join("\\n") : "";',
    reason: "Cursor's server file; its own lane moves it to errorStack",
  },
  {
    file: "src/components/app-shell.tsx",
    text: 'className={cn("sticky top-13 z-20 md:top-14", BAND_LOOK.stack)}',
    reason: "a style key of BAND_LOOK, not an error's stack",
  },
  {
    file: "src/components/app-shell.tsx",
    text: "className={BAND_LOOK.stack}",
    reason: "a style key of BAND_LOOK, not an error's stack",
  },
];

/** Every `.stack` property read in one file, as `{ line, text }` (the line's trimmed text). */
export function stackReads(path: string, text: string): { line: number; text: string }[] {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lines = text.split("\n");
  const out: { line: number; text: string }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAccessExpression(node) && node.name.text === "stack") {
      const line = source.getLineAndCharacterOfPosition(node.name.getStart(source)).line;
      out.push({ line: line + 1, text: (lines[line] ?? "").trim() });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return out;
}

/** The findings over a set of files: reads outside the home and the exceptions, and stale lines. */
export function findings(
  files: readonly { file: string; text: string }[],
  exceptions: readonly { file: string; text: string; reason: string }[] = EXCEPTIONS,
): string[] {
  const out: string[] = [];
  const used = new Set<number>();
  for (const { file, text } of files) {
    if (file === HOME) continue;
    for (const read of stackReads(file, text)) {
      const index = exceptions.findIndex(
        (entry) => entry.file === file && entry.text === read.text,
      );
      if (index === -1) out.push(`${file}:${read.line} reads .stack outside errorStack`);
      else used.add(index);
    }
  }
  exceptions.forEach((entry, index) => {
    if (!used.has(index)) out.push(`stale exception: ${entry.file} | ${entry.text}`);
  });
  return out;
}

describe("one reader of an Error's stack (INC-1315)", () => {
  it("ESC-1 no file under src/ reads .stack outside errorStack, and no exception is stale", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true })
      .filter((path) => !path.startsWith("src/integrations/"))
      .map((file) => ({ file, text: readFileSync(file, "utf8") }));
    expect(files.length).toBeGreaterThan(500);
    expect(findings(files)).toEqual([]);
  });

  it("ESC-2 planted: an Error's .stack is refused, errorStack passes, a stale exception fails", () => {
    const planted = [
      "export function a(e: unknown) {",
      "  const s = (e as Error).stack;",
      "  return errorStack(e) ?? s;",
      "}",
    ].join("\n");
    expect(findings([{ file: "src/features/x/planted.ts", text: planted }], [])).toEqual([
      "src/features/x/planted.ts:2 reads .stack outside errorStack",
    ]);
    expect(findings([{ file: HOME, text: planted }], [])).toEqual([]);
    expect(
      findings(
        [{ file: "src/features/x/clean.ts", text: "export const b = errorStack(1);" }],
        [{ file: "src/features/x/gone.ts", text: "x.stack", reason: "planted" }],
      ),
    ).toEqual(["stale exception: src/features/x/gone.ts | x.stack"]);
  });
});
