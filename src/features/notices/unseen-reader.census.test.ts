import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/** LB item 4 — UNR: `readUnseen` is called only by the one unseen hook (use-unseen-notices.ts). */
const HOME = "src/features/notices/use-unseen-notices.ts";
const SERVICE = "src/features/notices/notices-service.ts";
const CALL = /\breadUnseen\s*\(/;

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
});
