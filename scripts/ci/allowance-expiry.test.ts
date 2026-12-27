import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { allowanceLines } from "../conformance/kit";
import {
  OWN_GRAMMAR,
  WARN_DAYS,
  allowlistCensus,
  allowlistFiles,
  endingSoon,
  warnings,
} from "./allowance-expiry";

/**
 * DEC-512 (cursor bundle C4, D4) — a warning before an allowance ends.
 * - CF-EXPIRY-1: a planted allowlist — a line within 14 days warns by file, key and date; the
 *   fourteenth day warns, the fifteenth does not; a past date, a record number and `permanent` do not.
 * - CF-EXPIRY-2: the real allowlists are all read through the kit's parser (two named grammars of
 *   their own aside); a line ending soon would warn — proven by moving "today" to the day the soonest
 *   real date is 14 days away.
 * - CF-EXPIRY-3: the CI step's self-test runs and passes.
 * - CF-EXPIRY-4 (cursor bundle C13, INC-1461): on a planted tree, a near line in an allowlist under
 *   a planted `src/` path warns; one under a `fixtures/` folder is not read; a file named in the
 *   own-grammar list is not parsed; a gone name throws; a found allowlist of another grammar that
 *   the list does not name fails.
 * - CF-EXPIRY-5: on the real tree, every found allowlist outside the own-grammar list parses, and
 *   the files outside `scripts/conformance` that carry dated ends are among those read.
 */

describe("a warning before an allowance ends (DEC-512)", () => {
  it("CF-EXPIRY-1 a planted near line warns by file, key and date; far, past, record and permanent do not", () => {
    const dir = mkdtempSync(join(tmpdir(), "expiry-"));
    try {
      const file = join(dir, "planted-allowlist.txt");
      writeFileSync(
        file,
        [
          "# planted",
          "near | four days | 2030-01-14",
          "today | the day itself | 2030-01-10",
          "edge | the fourteenth day | 2030-01-24",
          "far | the fifteenth day | 2030-01-25",
          "past | already over | 2030-01-09",
          "record | a record number | INC-1",
          "forever | no date | permanent",
          "",
        ].join("\n"),
      );
      expect(endingSoon(file, "2030-01-10").map((e) => [e.key, e.days])).toEqual([
        ["today", 0],
        ["near", 4],
        ["edge", WARN_DAYS],
      ]);
      const lines = warnings([file], "2030-01-10");
      expect(lines).toHaveLength(3);
      expect(lines[1]).toBe(
        `::warning file=${file},line=2::allowance "near" in ${file}:2 ends 2030-01-14 (in 4 days); renew it with a reason or remove it`,
      );
      expect(lines[0]).toContain("(today)");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("CF-EXPIRY-2 every real allowlist but those of their own grammar is read; the soonest real date warns when it is 14 days away", () => {
    const files = allowlistFiles();
    expect(files.length).toBeGreaterThan(50);
    for (const name of Object.keys(OWN_GRAMMAR))
      expect(files.some((file) => file.endsWith(name))).toBe(false);
    const dated = files.flatMap((file) => endingSoon(file, "1970-01-01", 100_000));
    expect(dated.length).toBeGreaterThan(0);
    const soonest = dated.reduce((a, b) => (a.until <= b.until ? a : b));
    const fourteenBefore = new Date(
      Date.parse(`${soonest.until}T00:00:00Z`) - WARN_DAYS * 86_400_000,
    )
      .toISOString()
      .slice(0, 10);
    const lines = warnings(files, fourteenBefore);
    expect(
      lines.some((line) => line.includes(`"${soonest.key}"`) && line.includes(soonest.until)),
    ).toBe(true);
  });

  it("CF-EXPIRY-3 the step's self-test plants its lines and passes", () => {
    const run = spawnSync("bun", ["scripts/ci/allowance-expiry.ts", "--self-test"], {
      encoding: "utf8",
      timeout: 60_000,
    });
    expect([run.status, run.stdout.trim()], run.stderr).toEqual([
      0,
      "allowance-expiry self-test OK: the near line warns; far, past, record and permanent do not",
    ]);
  });

  it("CF-EXPIRY-4 a planted tree: a near line under src warns, a fixtures folder is not read, a named own-grammar file is not parsed, a gone name throws, an unnamed other grammar fails", () => {
    const base = mkdtempSync(join(tmpdir(), "expiry-tree-"));
    const plant = (path: string, text: string) => {
      mkdirSync(dirname(join(base, path)), { recursive: true });
      writeFileSync(join(base, path), text);
    };
    try {
      const near = "# planted\nnear | four days | 2030-01-14\nfar | fifteen days | 2030-01-25\n";
      plant("src/feature/planted-allowlist.txt", near);
      plant("scripts/fixtures/deep/planted-allowlist.txt", near);
      plant("scripts/own-allowlist.txt", "one cell only\n");
      const own = { "scripts/own-allowlist.txt": "planted: one cell, no end" };

      const census = allowlistCensus(base, own);
      expect(census.read).toEqual(["src/feature/planted-allowlist.txt"]);
      expect(census.named).toEqual(["scripts/own-allowlist.txt"]);
      expect(census.perRoot).toEqual({ src: 1, e2e: 0, scripts: 0, supabase: 0, docs: 0 });
      const lines = warnings(allowlistFiles(base, own), "2030-01-10");
      expect(lines).toEqual([
        `::warning file=${join(base, "src/feature/planted-allowlist.txt")},line=2::allowance "near" in ${join(base, "src/feature/planted-allowlist.txt")}:2 ends 2030-01-14 (in 4 days); renew it with a reason or remove it`,
      ]);

      expect(() =>
        allowlistCensus(base, { ...own, "scripts/gone-allowlist.txt": "planted" }),
      ).toThrow("scripts/gone-allowlist.txt is named in OWN_GRAMMAR and is gone");

      plant("docs/other-allowlist.txt", "a pattern with no cells\n");
      expect(() => allowlistCensus(base, own)).toThrow(
        /docs\/other-allowlist\.txt is not in the kit's grammar .* OWN_GRAMMAR does not name it/,
      );
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it("CF-EXPIRY-5 the real tree: every allowlist outside the own-grammar list parses, and the dated files beyond scripts/conformance are read", () => {
    const census = allowlistCensus();
    for (const path of census.read) {
      expect(() => allowanceLines(path, { permanent: true, expired: "keep" }), path).not.toThrow();
      expect(Object.hasOwn(OWN_GRAMMAR, path), path).toBe(false);
    }
    expect(census.named.sort()).toEqual(Object.keys(OWN_GRAMMAR).sort());
    expect(census.read).toEqual(
      expect.arrayContaining([
        "src/i18n/message-values-allowlist.txt",
        "src/test/logical-directions-allowlist.txt",
        "scripts/ci/turn-checks-allowlist.txt",
        "scripts/doors/allowances/standing-allowlist.txt",
      ]),
    );
    expect(census.read.some((path) => path.includes("/fixtures/"))).toBe(false);
  });
});
