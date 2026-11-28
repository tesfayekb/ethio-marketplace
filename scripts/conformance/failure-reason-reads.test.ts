import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readAllowlist, report, TREE_SCAN_MS } from "./kit";
import { failureReadCensus, failureReadFiles, failureReadLines } from "./failure-reason-reads";

/**
 * INC-1360 (cursor-bundle-8c-3c ruling 1, decision 3) — a notice's reason is read only after its
 * reader has arrived, through `failureReasonOf` (src/test/failure-reason.ts). The census is
 * failure-reason-reads.ts; its allowlist holds the mechanism's own two tests, `permanent`.
 */

const ALLOWLIST = "scripts/conformance/failure-reason-reads-allowlist.txt";

/** TD-8's line 208 as it stood at 3dc448dc3 (src/features/admin-listings/tier-dialog.test.tsx). */
const TD8_AT_3DC448DC3 = `    expect(refused.getAttribute("data-failure-reason")).toBe("refused");`;

describe("a notice's reason is read after its reader (INC-1360)", () => {
  it(
    "CF-FRR-1 no unit test under src/ reads a notice's reason by hand, or its file holds a line",
    () => {
      const files = failureReadFiles();
      const { keys, findings } = failureReadCensus(files);
      const allowed = readAllowlist(ALLOWLIST, keys, { permanent: true });
      console.log(
        `[CF-FRR-1] tests read: ${files.length}; files reading by hand: ${keys.length}; lines: ${findings.length}; allowlist: ${allowed.size}`,
      );
      expect(files.length).toBeGreaterThan(500);
      expect(report(findings.filter((hit) => !allowed.has(hit.file)))).toBe("");
      expect([...allowed.keys()].sort()).toEqual([
        "src/components/shell/failure-notice.test.tsx",
        "src/components/shell/failure-reason.test.ts",
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-FRR-2 TD-8's line as it stood at 3dc448dc3 is found, as is the hook's first reading; the helper, a comment and another attribute are not", () => {
    const text = [
      `import { failureReasonOf } from "@/test/failure-reason";`,
      TD8_AT_3DC448DC3,
      `  await waitFor(() => expect(notice).toHaveAttribute("data-failure-reason", "refused"));`,
      `  const { result } = renderHook(() => useFailureKind(error));`,
      `  expect(await failureReasonOf(notice)).toBe("refused");`,
      `  // data-failure-reason is read through the helper`,
      `  expect(notice).toHaveAttribute("data-failure-class", "refused 400");`,
    ].join("\n");
    expect(failureReadLines("planted.test.tsx", text).map((hit) => hit.line)).toEqual([2, 3, 4]);
    const planted = failureReadCensus(["planted.test.tsx", "clean.test.tsx"], (file) =>
      file === "planted.test.tsx" ? text : `expect(await failureReasonOf(notice)).toBe("network");`,
    );
    expect(planted.keys).toEqual(["planted.test.tsx"]);
  });

  it("CF-FRR-3 the walker reads only unit tests, and a planted file on disk is read from it", () => {
    const dir = "node_modules/.cache/failure-reason-reads";
    mkdirSync(dir, { recursive: true });
    try {
      writeFileSync(`${dir}/planted.test.tsx`, `${TD8_AT_3DC448DC3}\n`);
      writeFileSync(`${dir}/notice.tsx`, `<div data-failure-reason={reading.kind} />\n`);
      const files = failureReadFiles([dir]);
      expect(files).toEqual([`${dir}/planted.test.tsx`]);
      expect(failureReadCensus(files).keys).toEqual([`${dir}/planted.test.tsx`]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("CF-FRR-4 a line for a file that no longer reads by hand is stale and fails", () => {
    const { keys } = failureReadCensus(["src/components/shell/failure-reason.test.ts"], () =>
      [
        `expect(await failureReasonOf(notice)).toBe("server");`,
        `const reason = await failureReasonOf(notice);`,
      ].join("\n"),
    );
    expect(keys).toEqual([]);
    expect(() => readAllowlist(ALLOWLIST, keys, { permanent: true })).toThrow("stale allowance");
  });
});
