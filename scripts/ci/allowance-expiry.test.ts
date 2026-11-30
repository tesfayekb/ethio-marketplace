import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OWN_GRAMMAR, WARN_DAYS, allowlistFiles, endingSoon, warnings } from "./allowance-expiry";

/**
 * DEC-512 (cursor bundle C4, D4) — a warning before an allowance ends.
 * - CF-EXPIRY-1: a planted allowlist — a line within 14 days warns by file, key and date; the
 *   fourteenth day warns, the fifteenth does not; a past date, a record number and `permanent` do not.
 * - CF-EXPIRY-2: the real allowlists are all read through the kit's parser (two named grammars of
 *   their own aside); a line ending soon would warn — proven by moving "today" to the day the soonest
 *   real date is 14 days away.
 * - CF-EXPIRY-3: the CI step's self-test runs and passes.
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

  it("CF-EXPIRY-2 every real allowlist but the two of their own grammar is read; the soonest real date warns when it is 14 days away", () => {
    const files = allowlistFiles("scripts/conformance");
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
});
