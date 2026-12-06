import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE RULES CONSTANT FOLLOWS THE RULES' TEXT
 * (CF-SCW-2). Every screening verdict is recorded under a rules version whose code half holds
 * `RULES_CONSTANT` (src/server/screening/rules-version.ts): a change to the rules modules — the
 * cleaning, the masking patterns, the rules check, the judge's material and its limits — that does
 * not move the constant would leave the old verdicts standing as current. The record
 * `screening-rules-hash.txt` holds the constant and the sha256 of those modules' text as they stood
 * when the constant was last raised; this census fails the change that moves one without the other.
 *
 * To raise the constant: raise `RULES_CONSTANT`, run this census, and write the digest it names
 * into the record's `sha256` line, in the same commit.
 */

export const RULES_MODULES = [
  "src/server/translation-checks.ts",
  "src/server/screening/clean.ts",
  "src/server/screening/rules-check.ts",
  "src/server/screening/judge-fields.ts",
  "src/server/screening/judge-material.ts",
] as const;

const RECORD = "scripts/conformance/screening-rules-hash.txt";
const VERSION_FILE = "src/server/screening/rules-version.ts";

/** `RULES_CONSTANT`, read from its file's text (this census imports no server module). */
export function constantOf(text: string): number | null {
  const found = /^export const RULES_CONSTANT = (\d+);$/m.exec(text)?.[1];
  return found === undefined ? null : Number(found);
}

/** The sha256 of the rules modules, each read as `<path>\n<text>\n`, in the list's order. */
export function rulesDigest(root: string, modules: readonly string[] = RULES_MODULES): string {
  const hash = createHash("sha256");
  for (const path of modules) hash.update(`${path}\n${readFileSync(join(root, path), "utf8")}\n`);
  return hash.digest("hex");
}

export type RulesRecord = { constant: number; sha256: string };

/** The record's two lines (`constant <n>`, `sha256 <hex>`); comment lines start with `#`. */
export function readRecord(text: string): RulesRecord | null {
  const constant = /^constant (\d+)$/m.exec(text)?.[1];
  const sha256 = /^sha256 ([0-9a-f]{64})$/m.exec(text)?.[1];
  return constant === undefined || sha256 === undefined
    ? null
    : { constant: Number(constant), sha256 };
}

/** What the record and the tree disagree on, named; empty when they agree. */
export function recordFindings(
  record: RulesRecord | null,
  constant: number,
  digest: string,
): string[] {
  if (record === null) return [`${RECORD} has no \`constant\` and \`sha256\` lines`];
  if (record.constant === constant && record.sha256 === digest) return [];
  if (record.constant === constant)
    return [
      `the rules modules changed (sha256 ${digest}) and RULES_CONSTANT is still ${constant}: raise it, then write the digest into ${RECORD}`,
    ];
  return [
    `RULES_CONSTANT is ${constant}, the record says ${record.constant}: write \`constant ${constant}\` and \`sha256 ${digest}\` into ${RECORD}`,
  ];
}

describe("the rules constant follows the rules' text (CF-SCW-2)", () => {
  it("CF-SCW-2 the record names the constant and the digest of the rules modules as they stand", () => {
    const root = process.cwd();
    const record = readRecord(readFileSync(join(root, RECORD), "utf8"));
    const constant = constantOf(readFileSync(join(root, VERSION_FILE), "utf8"));
    expect(constant).not.toBeNull();
    expect(recordFindings(record, constant ?? -1, rulesDigest(root))).toEqual([]);
  });

  it("CF-SCW-3 planted: a changed text with the constant unmoved, and a raised constant with an unwritten record, are each named", () => {
    const record: RulesRecord = { constant: 1, sha256: "a".repeat(64) };
    expect(recordFindings(record, 1, "a".repeat(64))).toEqual([]);
    expect(recordFindings(record, 1, "b".repeat(64))).toEqual([
      `the rules modules changed (sha256 ${"b".repeat(64)}) and RULES_CONSTANT is still 1: raise it, then write the digest into ${RECORD}`,
    ]);
    expect(recordFindings(record, 2, "b".repeat(64))[0]).toContain("the record says 1");
    expect(recordFindings(record, 2, "a".repeat(64))[0]).toContain("the record says 1");
    expect(recordFindings(null, 1, "a".repeat(64))).toHaveLength(1);
    expect(readRecord("# note\nconstant 3\nsha256 " + "c".repeat(64) + "\n")).toEqual({
      constant: 3,
      sha256: "c".repeat(64),
    });
    expect(readRecord("constant x\n")).toBeNull();
    expect(constantOf("export const RULES_CONSTANT = 4;\n")).toBe(4);
    expect(constantOf("const RULES_CONSTANT = 4;")).toBeNull();
    // the digest reads the modules' text: it is stable, and it moves with a module's order
    const root = process.cwd();
    expect(rulesDigest(root)).toBe(rulesDigest(root));
    expect(rulesDigest(root, [...RULES_MODULES].reverse())).not.toBe(rulesDigest(root));
  });
});
