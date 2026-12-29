import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-899 — ONE BUTTON. Every control a person presses renders through the Button primitive
 * (button.tsx), so its focus ring, press look, disabled state and size come from one place. This
 * census refuses a raw `<button` in a `.tsx` file outside src/components/ui/ (tests excluded).
 *
 * A control that is not a button by role keeps its element: a listbox option, a tab, a field
 * trigger drawn as an input, a photo's own hit area. Each such file is a line below,
 * `file (count) | reason | until`; the count is the file's raw buttons, so a new one fails and a
 * moved one leaves a stale line, which also fails.
 */
export const RAW_BUTTON_ALLOWLIST = `
src/components/searchable-picker.tsx (1) | a listbox option (role="option"), not a button | INC-899
src/components/shell/date-field.tsx (1) | the date field's trigger, drawn as an input | INC-899
src/components/shell/location-selector.tsx (1) | the location field's trigger, drawn as a band segment input | INC-899
src/components/shell/panel-tabs.tsx (1) | a tab (role="tab"), not a button | INC-899
src/features/posting/phone-number-field.tsx (1) | the country-code trigger inside the phone input | INC-899
src/features/posting/preview/photo-gallery.tsx (2) | the main photo and the thumbnails: image hit areas | INC-899
src/features/posting/step-specifications.tsx (1) | the options trigger, drawn as an input (controlClass) | INC-899
`;

const RAW = /<button[\s>/]/g;

/** The raw buttons of one file's text. */
export function rawButtons(text: string): number {
  return (text.match(RAW) ?? []).length;
}

type Line = { key: string; reason: string; until: string };

/** The allowlist's lines; a malformed, expired or duplicate line throws. */
export function readLines(text: string, today = new Date().toISOString().slice(0, 10)): Line[] {
  const seen = new Set<string>();
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      if (cells.length !== 3 || cells.some((cell) => cell === "")) {
        throw new Error(`expected three non-empty cells: ${line}`);
      }
      const [key, reason, until] = cells;
      if (/^\d{4}-\d{2}-\d{2}$/.test(until)) {
        if (until < today) throw new Error(`expired allowance: ${line}`);
      } else if (!/^(?:INC|DEC)-\d+$/.test(until)) throw new Error(`invalid until: ${line}`);
      if (seen.has(key)) throw new Error(`duplicate key: ${line}`);
      seen.add(key);
      return { key, reason, until };
    });
}

/** The census's findings: each file's raw buttons not covered by a line, and each stale line. */
export function judge(counts: ReadonlyMap<string, number>, lines: readonly Line[]): string[] {
  const found = new Set([...counts].filter(([, n]) => n > 0).map(([file, n]) => `${file} (${n})`));
  const allowed = new Set(lines.map((line) => line.key));
  return [
    ...[...found].filter((key) => !allowed.has(key)).map((key) => `raw button: ${key}`),
    ...[...allowed].filter((key) => !found.has(key)).map((key) => `stale line: ${key}`),
  ];
}

function census(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const path of walkFiles(["src"], { ext: ["tsx"], skipTests: true })) {
    if (path.startsWith("src/components/ui/")) continue;
    counts.set(path, rawButtons(readFileSync(path, "utf8")));
  }
  return counts;
}

describe("every pressed control renders through Button (INC-899)", () => {
  it("RBC-1 no raw button outside src/components/ui/ beyond the allowlist", () => {
    expect(judge(census(), readLines(RAW_BUTTON_ALLOWLIST))).toEqual([]);
  });

  it("RBC-2 a planted raw button is refused", () => {
    const planted = new Map([
      ["src/features/x/planted.tsx", rawButtons('<button type="button">Go</button>')],
    ]);
    expect(judge(planted, [])).toEqual(["raw button: src/features/x/planted.tsx (1)"]);
    expect(rawButtons('<Button type="button">Go</Button>')).toBe(0);
  });

  it("RBC-3 a stale, expired or malformed allowlist line fails", () => {
    const lines = readLines("src/a.tsx (1) | a tab | INC-899");
    expect(judge(new Map([["src/a.tsx", 0]]), lines)).toEqual(["stale line: src/a.tsx (1)"]);
    expect(() => readLines("src/a.tsx (1) | a tab | 2020-01-01", "2026-11-29")).toThrow(
      "expired allowance",
    );
    expect(() => readLines("src/a.tsx (1) | a tab")).toThrow("expected three non-empty cells");
    expect(() => readLines("src/a.tsx (1) | a | INC-1\nsrc/a.tsx (1) | b | INC-1")).toThrow(
      "duplicate key",
    );
  });
});
