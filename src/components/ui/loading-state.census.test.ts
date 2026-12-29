import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * L2 Part 2 — ONE LOADING STATE. A screen waiting for its data draws `LoadingState`
 * (loading-state.tsx), never its own words, pulse or spinner. This census counts, in every `.tsx`
 * under src/ (tests excluded), a bare `<Spinner`, a `<Skeleton`, an `animate-pulse`, and a
 * "loading" key's words (`t("…oading…")`) that are not a `LoadingState`'s label. A file that keeps
 * one is a line below, `file (count) | reason | until`; a new one fails, and a moved one leaves a
 * stale line, which also fails.
 */
export const LOADING_ALLOWLIST = `
src/components/marketplace/feed-fallback.tsx (1) | a named shaped caller: the feed's first row of cards, its own Skeleton shape and screen-reader label (L1) | INC-945
src/components/shell/chart-frame.tsx (2) | a named shaped caller: the chart's own Skeleton box and screen-reader label | DEC-510
src/components/shell/detail-panel.tsx (4) | a named shaped caller: the detail panel's three lines and screen-reader label | DEC-510
src/components/shell/stat-card.tsx (4) | a named shaped caller: the stat card's three lines and screen-reader label | DEC-510
src/components/shell/app-rail.tsx (2) | the rail's glyph placeholder holds its tile's box while the category glyphs load | DEC-510
src/features/posting/step-review.tsx (1) | an action's busy state (the share check's spinner), not a screen's loading | DEC-510
src/features/posting/step-photos.tsx (1) | an upload's progress words on its tile, an action's busy state | DEC-510
src/features/posting/step-specifications.tsx (1) | the options trigger's own words while its choices load, a control's busy state | DEC-510
src/features/admin-attributes/attributes-page.tsx (1) | a table cell's own words for a read not answered (D49), keyed by its text in the failure-notice census (FNC-4b) | DEC-510
src/features/admin/translations/delete-language-dialog.tsx (1) | the counts sentence's own words while its preview reads, inline in a paragraph | DEC-510
src/features/admin/translations/language-picker.tsx (1) | a select field's placeholder while its choices load (FieldSelect's loadingLabel) | DEC-510
src/features/admin/translations/languages-page.tsx (1) | a select field's placeholder while its choices load (FieldSelect's loadingLabel) | DEC-510
src/features/admin/translations/translator-card.tsx (1) | a select field's placeholder while its choices load (FieldSelect's loadingLabel) | DEC-510
src/features/auth/mfa/staff-factor-gate.tsx (1) | Cursor's file (src/features/auth): moved in Cursor's lane | DEC-510
src/routes/admin.tsx (1) | Cursor's file (src/routes/admin.tsx): moved in Cursor's lane | DEC-510
`;

const BARE = /<Spinner[\s/>]|<Skeleton[\s/>]|\banimate-pulse\b/g;
const WORDS = /tv?\("[\w.]*oading\w*"[),]/g;

/** The loading markup in one file's text that does not go through LoadingState. */
export function bareLoading(text: string): number {
  const bare = (text.match(BARE) ?? []).length;
  const words = [...text.matchAll(WORDS)].filter((match) => {
    const before = text.slice(Math.max(0, (match.index ?? 0) - 8), match.index);
    return !before.endsWith("label={");
  }).length;
  return bare + words;
}

type Line = { key: string; until: string };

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
      const [key, , until] = cells;
      if (/^\d{4}-\d{2}-\d{2}$/.test(until)) {
        if (until < today) throw new Error(`expired allowance: ${line}`);
      } else if (!/^(?:INC|DEC)-\d+$/.test(until)) throw new Error(`invalid until: ${line}`);
      if (seen.has(key)) throw new Error(`duplicate key: ${line}`);
      seen.add(key);
      return { key, until };
    });
}

export function judge(counts: ReadonlyMap<string, number>, lines: readonly Line[]): string[] {
  const found = new Set([...counts].filter(([, n]) => n > 0).map(([file, n]) => `${file} (${n})`));
  const allowed = new Set(lines.map((line) => line.key));
  return [
    ...[...found].filter((key) => !allowed.has(key)).map((key) => `bare loading: ${key}`),
    ...[...allowed].filter((key) => !found.has(key)).map((key) => `stale line: ${key}`),
  ];
}

const MECHANISM = new Set(["src/components/ui/loading-state.tsx"]);

describe("every screen's loading branch draws LoadingState (L2 Part 2)", () => {
  it("LST-1 no bare spinner, skeleton, pulse or loading words beyond the allowlist", () => {
    const counts = new Map<string, number>();
    for (const path of walkFiles(["src"], { ext: ["tsx"], skipTests: true })) {
      if (MECHANISM.has(path)) continue;
      counts.set(path, bareLoading(readFileSync(path, "utf8")));
    }
    expect(judge(counts, readLines(LOADING_ALLOWLIST))).toEqual([]);
  });

  it("LST-2 a planted hand-built loading line and a bare spinner are refused", () => {
    expect(bareLoading('<p className="text-sm">{t("common.loading")}</p>')).toBe(1);
    expect(bareLoading('<Spinner label={t("feed.loading")} />')).toBe(1);
    expect(bareLoading('<p>{tv("post.photos.uploading", { percent: 4 })}</p>')).toBe(1);
    expect(bareLoading('<LoadingState label={t("common.loading")} />')).toBe(0);
    const planted = new Map([["src/features/x/planted.tsx", 1]]);
    expect(judge(planted, [])).toEqual(["bare loading: src/features/x/planted.tsx (1)"]);
  });

  it("LST-3 a stale, expired or malformed allowlist line fails", () => {
    const lines = readLines("src/a.tsx (1) | a reason | DEC-510");
    expect(judge(new Map([["src/a.tsx", 0]]), lines)).toEqual(["stale line: src/a.tsx (1)"]);
    expect(() => readLines("src/a.tsx (1) | a reason | 2020-01-01", "2026-11-29")).toThrow(
      "expired allowance",
    );
    expect(() => readLines("src/a.tsx (1) | a reason")).toThrow("expected three non-empty cells");
  });
});
