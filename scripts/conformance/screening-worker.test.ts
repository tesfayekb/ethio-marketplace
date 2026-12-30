import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE SCREENING WORKER TOUCHES THE DATABASE
 * THROUGH THREE DOORS (CF-SCW-1). The worker's folder, src/server/screening/, holds the
 * orchestrator and the pure modules it reads: it is given its three doors and its two judges as
 * functions (worker-types.ts) and wires none of them itself. The job's core,
 * src/server/jobs/screening-run.ts, outside the folder, calls the registry's own doors, as the
 * storage purge does.
 *
 * The census reads every non-test file of the folder and fails on: a table read or write (a call of
 * a method named `from`, `Array.from` aside); a call of any database function (`.rpc(`) whose first
 * argument is not the literal name of one of the three doors; and an import of a database client
 * (the platform's client, the server's client factories, the browser door, the route context's
 * service client). No allowlist: the exceptions are none.
 */

const FOLDER = "src/server/screening";
export const DOORS = ["screening_claim", "screening_record", "screening_apply"] as const;
const CLIENT = [
  /(^|\/)@supabase\//,
  /integrations\/supabase/,
  /server\/supabase/,
  /supabase-door/,
  /client\.server/,
  /user-client/,
  /@\/server\/route$/,
];

type Finding = { file: string; line: number; what: string };

function line(node: ts.Node, source: ts.SourceFile): number {
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}

/** The census's findings in one text. */
export function workerFindings(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const from = node.moduleSpecifier.text;
        if (CLIENT.some((pattern) => pattern.test(from)))
          findings.push({
            file,
            line: line(node, source),
            what: `imports a database client (${from})`,
          });
      }
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
        const target = node.arguments[0];
        if (
          target !== undefined &&
          ts.isStringLiteralLike(target) &&
          CLIENT.some((pattern) => pattern.test(target.text))
        )
          findings.push({ file, line: line(node, source), what: "imports a database client" });
      }
      if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
      const method = node.expression.name.text;
      const receiver = node.expression.expression;
      if (method === "from" && !(ts.isIdentifier(receiver) && receiver.text === "Array"))
        findings.push({ file, line: line(node, source), what: "reads or writes a table (.from)" });
      if (method === "rpc") {
        const first = node.arguments[0];
        const name = first !== undefined && ts.isStringLiteralLike(first) ? first.text : null;
        if (name === null || !(DOORS as readonly string[]).includes(name))
          findings.push({
            file,
            line: line(node, source),
            what: `calls a database function that is not one of the three doors (${name ?? "a computed name"})`,
          });
      }
    },
    text,
  );
  return findings;
}

export function folderFindings(root: string): Finding[] {
  const findings: Finding[] = [];
  const files = walkFiles([join(root, FOLDER)], { ext: ["ts", "tsx"], skipTests: true });
  for (const path of files) {
    const file = relative(root, path).split("\\").join("/");
    findings.push(...workerFindings(file, readFileSync(path, "utf8")));
  }
  return findings;
}

describe("the screening worker touches the database through three doors (CF-SCW-1)", () => {
  it(
    "CF-SCW-1 no table read or write, no database function but the three doors, no database client stands in the worker's folder",
    () => {
      expect(report(folderFindings(process.cwd()))).toBe("");
      // the census is not blind: the folder has the orchestrator and its modules
      const files = walkFiles([join(process.cwd(), FOLDER)], { ext: ["ts"], skipTests: true });
      expect(files.length).toBeGreaterThan(8);
    },
    TREE_SCAN_MS,
  );

  it("CF-SCW-1b planted: a table read, a fourth database function and a client import each fail by their line; the three doors, Array.from and a test file pass", () => {
    const root = mkdtempSync(join(tmpdir(), "cf-scw-"));
    try {
      mkdirSync(join(root, FOLDER), { recursive: true });
      writeFileSync(
        join(root, FOLDER, "worker.ts"),
        [
          "const rows = Array.from([1]);",
          "export const claim = (db: Db) => db.rpc('screening_claim', {});",
          "export const record = (db: Db) => db.rpc('screening_record', {});",
          "export const apply = (db: Db) => db.rpc('screening_apply', {});",
          "",
        ].join("\n"),
      );
      writeFileSync(join(root, FOLDER, "worker.test.ts"), "db.from('listings');\n");
      expect(report(folderFindings(root))).toBe("");

      // a planted table read
      writeFileSync(
        join(root, FOLDER, "reads.ts"),
        "export const a = (db: Db) => db.from('listings');\n",
      );
      expect(report(folderFindings(root))).toBe(
        `${FOLDER}/reads.ts:1 reads or writes a table (.from)`,
      );
      rmSync(join(root, FOLDER, "reads.ts"));

      // a planted fourth function, and a computed name
      writeFileSync(
        join(root, FOLDER, "fourth.ts"),
        "export const a = (db: Db, n: string) => [db.rpc('listing_delete', {}), db.rpc(n)];\n",
      );
      expect(report(folderFindings(root))).toBe(
        [
          `${FOLDER}/fourth.ts:1 calls a database function that is not one of the three doors (a computed name)`,
          `${FOLDER}/fourth.ts:1 calls a database function that is not one of the three doors (listing_delete)`,
        ].join("\n"),
      );
      rmSync(join(root, FOLDER, "fourth.ts"));

      // a planted client import, static and on demand
      writeFileSync(
        join(root, FOLDER, "client.ts"),
        "import { supabaseAdmin } from '@/integrations/supabase/client.server';\nexport const a = () => import('@/server/supabase/user-client');\n",
      );
      expect(report(folderFindings(root))).toBe(
        [
          `${FOLDER}/client.ts:1 imports a database client (@/integrations/supabase/client.server)`,
          `${FOLDER}/client.ts:2 imports a database client`,
        ].join("\n"),
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
