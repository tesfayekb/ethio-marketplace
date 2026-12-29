import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor bundle C1, fix E — ONE SERVER LOG LINE, WITH A REQUEST ID. Every line the server writes
 * while it answers a request goes through the one writer, `log` in src/server/log.ts, which puts
 * `[req <id>]` before what the caller wrote (src/server/request-scope.ts keeps the id). A bare
 * console call writes a line no one can tie to its request.
 *
 * The census reads every file of the three trees the server's lines come from — src/server/,
 * src/routes/api/ and src/server.ts, tests aside — and, since cursor bundle C4 (INC-1376), the
 * root route src/routes/__root.tsx, and refuses any use of the `console` object outside the
 * writer: a call, an alias (`const c = console`), a bracketed read. The root route is read by the
 * browser too, so the census names which of its functions run in the browser (BROWSER_RUN): a use
 * inside one of them keeps its browser path; every other function of the file runs on the server
 * (the server functions' handlers) and writes through the logger. No other allowlist: the
 * platform's generated server client (src/integrations/supabase/client.server.ts, never edited)
 * is outside the trees and keeps its two bare lines.
 */

const WRITER = "src/server/log.ts";
const TREES = ["src/server", "src/routes/api"];
const ENTRY = "src/server.ts";
const ROOT_ROUTE = "src/routes/__root.tsx";
/** The functions that run in the browser (the error view draws there too), by file. */
const BROWSER_RUN: Record<string, string[]> = { [ROOT_ROUTE]: ["ErrorComponent"] };

type Finding = { file: string; line: number; what: string };

/** True when the node sits inside a function declaration the file's browser list names. */
function inBrowserRun(file: string, node: ts.Node): boolean {
  const names = BROWSER_RUN[file] ?? [];
  for (let up: ts.Node | undefined = node.parent; up !== undefined; up = up.parent)
    if (ts.isFunctionDeclaration(up) && up.name !== undefined && names.includes(up.name.text))
      return true;
  return false;
}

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
      if (inBrowserRun(file, node)) return;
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
  files.push(join(root, ENTRY), join(root, ROOT_ROUTE));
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
      writeFileSync(join(root, ROOT_ROUTE), "export const a = 1;\n");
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

  it("CF-LOG-3 the root route (INC-1376): a console line in a server function's handler fails; the error view's, which runs in the browser too, is named and passes", () => {
    const root = mkdtempSync(join(tmpdir(), "cf-log-root-"));
    try {
      mkdirSync(join(root, "src/server"), { recursive: true });
      mkdirSync(join(root, "src/routes/api"), { recursive: true });
      writeFileSync(join(root, ENTRY), "export default {};\n");
      // The root as it stood: a handler's lines and the error view's, both bare.
      writeFileSync(
        join(root, ROOT_ROUTE),
        [
          "const getSsr = createServerFn({ method: 'GET' }).handler(async () => {",
          '  console.error("[ssr-error] /__root gate fetch threw", 1);',
          "});",
          "function ErrorComponent({ error }) {",
          "  console.error(error);",
          "  return null;",
          "}",
          "",
        ].join("\n"),
      );
      expect(report(logFindings(root))).toBe(
        "src/routes/__root.tsx:2 writes through console outside the one writer (src/server/log.ts)",
      );
      // The real file's own function is the one named; the same line in another function is not.
      writeFileSync(
        join(root, ROOT_ROUTE),
        "function RootComponent() {\n  console.error('x');\n  return null;\n}\n",
      );
      expect(report(logFindings(root))).toContain("src/routes/__root.tsx:2 writes through console");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
