import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../conformance/kit";
import { ghRead } from "./gh-read";

/**
 * cursor-stage3-x2 (contract 15, INC-1688) — the one reader of the Actions API, and CF-GHAPI-1: no
 * TypeScript file under scripts/ but the reader (tests aside) spawns `gh`. A file spawns it when it
 * holds the string `gh` alone (an argument of a spawn) or a command beginning `gh api`, `gh run`,
 * `gh pr` or `gh workflow`.
 */
const READER = "scripts/ci/gh-read.ts";
const COMMAND = /^gh(?:\s+(?:api|run|pr|workflow)\b|$)/;

export function spawnsGh(file: string, text: string): boolean {
  let found = false;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const visit = (node: ts.Node) => {
    const literal =
      ts.isStringLiteralLike(node) || ts.isTemplateHead(node) ? node.text.trimStart() : null;
    if (literal !== null && COMMAND.test(literal)) found = true;
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("the one reader of the Actions API (cursor-stage3-x2)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it(
    "CF-GHAPI-1 only the reader spawns gh under scripts/",
    () => {
      const root = process.cwd();
      const offenders = walkFiles([join(root, "scripts")], { ext: ["ts", "mts", "mjs"] })
        .map((file) => relative(root, file).split("\\").join("/"))
        .filter((file) => !file.endsWith(".test.ts") && file !== READER)
        .filter((file) => spawnsGh(file, readFileSync(join(root, file), "utf8")));
      expect(offenders).toEqual([]);
      expect(spawnsGh(READER, readFileSync(join(root, READER), "utf8"))).toBe(true);
      // planted: a private wrapper
      expect(
        spawnsGh(
          "scripts/ci/private.ts",
          'const read = (path: string) => spawnSync("gh", ["api", path]);',
        ),
      ).toBe(true);
      expect(spawnsGh("scripts/ci/private.ts", "// `gh api` is read elsewhere")).toBe(false);
    },
    TREE_SCAN_MS,
  );

  it("GHR-1 answers gh's text, and a failed read's reason and its stderr", () => {
    const bin = mkdtempSync(join(tmpdir(), "gh-read-"));
    try {
      writeFileSync(
        join(bin, "gh"),
        '#!/bin/sh\nif [ "$2" = missing ]; then echo "HTTP 404" >&2; exit 1; fi\necho "[$2 $4]"\n',
      );
      writeFileSync(join(bin, "timeout"), '#!/bin/sh\nshift 2\nexec "$@"\n');
      chmodSync(join(bin, "gh"), 0o755);
      chmodSync(join(bin, "timeout"), 0o755);
      vi.stubEnv("PATH", `${bin}:${process.env["PATH"] ?? ""}`);
      expect(ghRead("repos/a/b", ".x", 1)).toEqual({ ok: true, text: "[repos/a/b .x]\n" });
      const failed = ghRead("missing", ".x", 1);
      expect(failed.ok).toBe(false);
      if (!failed.ok) {
        expect(failed.stderr).toContain("HTTP 404");
        expect(failed.why).not.toBe("");
      }
    } finally {
      rmSync(bin, { recursive: true, force: true });
    }
  }, 60_000);
});
