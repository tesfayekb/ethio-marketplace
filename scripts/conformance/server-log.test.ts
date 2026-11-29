import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * Cursor bundle C1, fix E — ONE SERVER LOG LINE, WITH A REQUEST ID. Every line the server writes
 * while it answers a request goes through the one writer, `log` in src/server/log.ts, which puts
 * `[req <id>]` before what the caller wrote (src/server/request-scope.ts keeps the id). A bare
 * console call writes a line no one can tie to its request.
 *
 * The census reads every file of the three trees the server's lines come from — src/server/,
 * src/routes/api/ and src/server.ts, tests aside — and refuses any use of the `console` object
 * outside the writer: a call, an alias (`const c = console`), a bracketed read. No allowlist: the
 * platform's generated server client (src/integrations/supabase/client.server.ts, never edited)
 * is outside the three trees and keeps its two bare lines.
 */

const WRITER = "src/server/log.ts";
const TREES = ["src/server", "src/routes/api"];
const ENTRY = "src/server.ts";

type Finding = { file: string; line: number; what: string };

/** The uses of `console` in one text, by line. */
export function consoleUses(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      if (!ts.isIdentifier(node) || node.text !== "console") return;
      const parent = node.parent;
      // `x.console` and `{ console: … }` name something else; every other place reads the object.
      if (ts.isPropertyAccessExpression(parent) && parent.name === node) return;
      if (ts.isPropertyAssignment(parent) && parent.name === node) return;
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      findings.push({
        file,
        line,
        what: "writes through console outside the one writer (src/server/log.ts)",
      });
    },
    text,
  );
  return findings;
}

export function logFindings(root: string): Finding[] {
  const findings: Finding[] = [];
  const files = walkFiles(
    TREES.map((tree) => join(root, tree)),
    { ext: ["ts", "tsx"], skipTests: true },
  );
  files.push(join(root, ENTRY));
  for (const path of files) {
    const file = relative(root, path).split("\\").join("/");
    if (file === WRITER) continue;
    findings.push(...consoleUses(file, readFileSync(path, "utf8")));
  }
  return findings;
}

describe("one server log line, with a request id (fix E)", () => {
  it(
    "CF-LOG-1 no console call stands in src/server/, src/routes/api/ or src/server.ts but the writer's own",
    () => {
      expect(report(logFindings(process.cwd()))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-LOG-2 planted: logRouteError's body as it stood before the writer fails by its line; the writer's own is read as its own", () => {
    const root = mkdtempSync(join(tmpdir(), "cf-log-"));
    try {
      mkdirSync(join(root, "src/server/supabase"), { recursive: true });
      mkdirSync(join(root, "src/routes/api"), { recursive: true });
      // The body at a9ea020c4, read from src/server/supabase/user-client.ts.
      writeFileSync(
        join(root, "src/server/supabase/user-client.ts"),
        [
          "/** I4 — one `[ssr-error]` line for every throw and every deliberate 5xx. */",
          "export function logRouteError(path: string, error: unknown): void {",
          '  console.error("[ssr-error]", path, errorWithStack(error));',
          "}",
          "",
        ].join("\n"),
      );
      writeFileSync(join(root, WRITER), "export const write = () => console.error('x');\n");
      writeFileSync(
        join(root, "src/routes/api/x.ts"),
        "// console.error('in a comment')\nexport const a = 1;\n",
      );
      writeFileSync(join(root, "src/routes/api/x.test.ts"), "console.error('a test');\n");
      writeFileSync(join(root, "src/server.ts"), "export default { note: { console: 1 } };\n");
      expect(report(logFindings(root))).toBe(
        "src/server/supabase/user-client.ts:3 writes through console outside the one writer (src/server/log.ts)",
      );
      // an alias is a use, as a call is
      writeFileSync(join(root, "src/routes/api/x.ts"), "export const sink = console;\n");
      expect(report(logFindings(root))).toContain("src/routes/api/x.ts:1 writes through console");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
