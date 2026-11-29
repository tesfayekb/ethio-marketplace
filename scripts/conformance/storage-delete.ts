import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

import { visitTs, walkFiles } from "./kit";
import type { SchemaState } from "./schema-state";

/**
 * Cursor bundle C2b, Part F (INC-1167) — A STORED FILE'S LIFETIME. A photo's files leave storage in
 * one way: the row's deletion queues them (the AFTER DELETE trigger on `listing_photos`) and the
 * `storage-purge` job deletes them. So no file of `src/` or `scripts/` outside the job's own file
 * (and the adapter that defines the operation) calls `deleteObject` or the storage API's `remove`,
 * and the trigger exists. The browser harness (`e2e/`) removes its own scratch files and is not the
 * product's storage.
 */

/** The two files that may delete a stored file: the one deleter and the adapter's own definition. */
export const DELETERS: readonly string[] = [
  "src/server/jobs/storage-purge.ts",
  "src/server/media/storage.ts",
];

export const QUEUE_TRIGGER = { table: "listing_photos", fn: "listing_photo_files_queue" };

/** Every call of `deleteObject(` and of `<…>.storage.from(…).remove(` in `text`, with its line. */
export function deleteCalls(file: string, text: string): number[] {
  const lines: number[] = [];
  visitTs(
    file,
    (node, source) => {
      if (!ts.isCallExpression(node)) return;
      const callee = node.expression;
      const bare = ts.isIdentifier(callee) && callee.text === "deleteObject";
      const api =
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === "remove" &&
        /\bstorage\b/.test(callee.expression.getText(source));
      if (bare || api)
        lines.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
    },
    text,
  );
  return lines;
}

/** The files of `files` (path → text) outside the deleters that delete a stored file. */
export function deleterFindings(files: Map<string, string>): string[] {
  const findings: string[] = [];
  for (const [file, text] of files) {
    if (DELETERS.includes(file)) continue;
    for (const line of deleteCalls(file, text)) findings.push(`${file}:${String(line)}`);
  }
  return findings.sort();
}

export function sourceFiles(root: string): Map<string, string> {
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

/** The trigger that fills the queue: AFTER DELETE on listing_photos, running the queue function. */
export function triggerProblems(state: SchemaState): string[] {
  const found = state.triggers.find(
    (trigger) => trigger.table === QUEUE_TRIGGER.table && trigger.fn === QUEUE_TRIGGER.fn,
  );
  if (found === undefined) return [`no trigger on ${QUEUE_TRIGGER.table} runs ${QUEUE_TRIGGER.fn}`];
  return /\bAFTER\s+DELETE\b/i.test(found.text)
    ? []
    : [`the trigger ${found.name} is not AFTER DELETE`];
}
