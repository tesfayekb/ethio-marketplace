import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/** LB item 4 — UNR: `readUnseen` is called only by the one unseen hook (use-unseen-notices.ts). */
const HOME = "src/features/notices/use-unseen-notices.ts";
const SERVICE = "src/features/notices/notices-service.ts";
const CALL = /\breadUnseen\s*\(/;

/** LS3A (DEC-659) — the audience doors the panel doors replaced: no screen calls them any more. */
const OLD_DOOR = /["'`](my_notices|my_notices_unseen|my_notices_seen)["'`]/;

export function oldDoorSites(files: readonly { file: string; text: string }[]): string[] {
  const out: string[] = [];
  for (const { file, text } of files) {
    if (file.startsWith("src/integrations/") || file.endsWith(".generated.ts")) continue;
    text.split("\n").forEach((line, index) => {
      const door = OLD_DOOR.exec(line)?.[1];
      if (door !== undefined) out.push(`${file}:${index + 1} names the replaced door ${door}`);
    });
  }
  return out;
}

export function readUnseenCalls(files: readonly { file: string; text: string }[]): string[] {
  const out: string[] = [];
  for (const { file, text } of files) {
    if (file === HOME || file === SERVICE) continue;
    text.split("\n").forEach((line, index) => {
      if (CALL.test(line))
        out.push(`${file}:${index + 1} calls readUnseen outside useUnseenNotices`);
    });
  }
  return out;
}

describe("the unseen count has one reader (LB)", () => {
  it("UNR-1 no source outside the unseen hook calls readUnseen", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
      file,
      text: readFileSync(file, "utf8"),
    }));
    expect(readUnseenCalls(files)).toEqual([]);
  });

  it("UNR-2 a planted call in the header is refused; the hook's own call passes", () => {
    const planted = {
      file: "src/components/shell/app-header.tsx",
      text: "const a = 1;\nvoid readUnseen();\n",
    };
    const hook = { file: HOME, text: "return await readUnseen();\n" };
    expect(readUnseenCalls([planted, hook])).toEqual([
      "src/components/shell/app-header.tsx:2 calls readUnseen outside useUnseenNotices",
    ]);
  });

  it("UNR-3 no source names a replaced audience door; a planted call is refused", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
      file,
      text: readFileSync(file, "utf8"),
    }));
    expect(oldDoorSites(files)).toEqual([]);
    const door = ["my", "notices", "seen"].join("_");
    expect(
      oldDoorSites([{ file: "src/features/notices/x.ts", text: `await rpc("${door}", {});\n` }]),
    ).toEqual([`src/features/notices/x.ts:1 names the replaced door ${door}`]);
  });
});
