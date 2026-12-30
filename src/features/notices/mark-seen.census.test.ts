import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/** INC-1593 — MSC: `markSeen` is called only by the one mark-once hook (use-mark-seen-once.ts). */
const HOME = "src/features/notices/use-mark-seen-once.ts";
const SERVICE = "src/features/notices/notices-service.ts";
const CALL = /\bmarkSeen\s*\(/;

export function markSeenCalls(files: readonly { file: string; text: string }[]): string[] {
  const out: string[] = [];
  for (const { file, text } of files) {
    if (file === HOME || file === SERVICE) continue;
    text.split("\n").forEach((line, index) => {
      if (CALL.test(line)) out.push(`${file}:${index + 1} calls markSeen outside useMarkSeenOnce`);
    });
  }
  return out;
}

describe("the seen mark has one caller (INC-1593)", () => {
  it("MSC-1 no source outside the mark-once hook calls markSeen", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
      file,
      text: readFileSync(file, "utf8"),
    }));
    expect(markSeenCalls(files)).toEqual([]);
  });

  it("MSC-2 a planted call in a page is refused; the hook's own call passes", () => {
    const planted = {
      file: "src/features/notices/notifications-page.tsx",
      text: 'const a = 1;\nvoid markSeen("member");\n',
    };
    const hook = { file: HOME, text: "markSeen(audience).then(() => undefined);\n" };
    expect(markSeenCalls([planted, hook])).toEqual([
      "src/features/notices/notifications-page.tsx:2 calls markSeen outside useMarkSeenOnce",
    ]);
  });
});
