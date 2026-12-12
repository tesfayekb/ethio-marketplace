import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { report, TREE_SCAN_MS, walkFiles } from "./kit";
import { readNumberFindings } from "./read-numbers";

/**
 * CF-NUM-1 (LAW-NUM-1) — no `?? 0` of a read reaches a result count, a pager's total, a stat tile's
 * value or a service's `total`. No allowlist: a hit is fixed, never excused (ruling 1 of cursor
 * bundle 6, decision 6).
 */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

describe("a read's number is never invented (LAW-NUM-1)", () => {
  it(
    "CFN-1 no file in src/ gives a result count, a pager's total, a tile's value or a service's total a zero of its own",
    () => {
      const files = walkFiles([join(ROOT, "src")], { ext: ["ts", "tsx"], skipTests: true })
        .filter((path) => !path.includes("/src/integrations/"))
        .map((path) => ({
          file: relative(ROOT, path).split("\\").join("/"),
          text: readFileSync(path, "utf8"),
        }));
      expect(files.length).toBeGreaterThan(500);
      expect(report(readNumberFindings(files))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CFN-2 planted: each form is named, the translation counts and a variable (c) included; a real zero written without `?? 0`, a typed absence and another name pass", () => {
    const planted = [
      "export function A({ q, s }: { q: Q; s: S }) {",
      "  return (",
      "    <div>",
      "      <Pager total={q.data?.totalCount ?? 0} />",
      "      <Pager total={(q.data?.totalCount ?? 0)} />",
      "      <Filters resultCount={q.data?.n ?? 0} />",
      "      <StatCard label={l} value={s.data?.count ?? 0} />",
      "      <StatCard label={l} value={s.data?.count} />",
      "      <Pager total={q.data?.totalCount} />",
      "      <Pager total={0} />",
      "      <Other value={s.data?.count ?? 0} />",
      "      <Pager offset={q.data?.offset ?? 0} />",
      "    </div>",
      "  );",
      "}",
      "export const b = (row: Row) => ({",
      "  total: Number(row.options_total ?? 0),",
      "  totalCount: row.n ?? 0,",
      "  moved: Number(row.moved ?? 0),",
      "  total: row.n,",
      "});",
      "// INC-1471 — the translation consoles' counts.",
      "export const c = (s?: Stats) => ({",
      "  untranslated: s?.untranslated ?? 0,",
      "  dataTotal: s?.total ?? 0,",
      "  approved: s?.approved,",
      "  uiTotal: 0,",
      "});",
      "export const D = (s?: Stats) => <AiBulkBar untranslated={s?.untranslated ?? 0} />;",
      "export const E = (s?: Stats) => <AiBulkBar untranslated={s?.untranslated} />;",
      "export const F = (s?: Stats) => <ApproveAllBar reviewable={s?.reviewable ?? 0} />;",
      "export const G = (s?: Stats) => <ApproveAllBar reviewable={s?.reviewable} />;",
      "// INC-1591 — form (c): a count read into a variable with `?? 0`.",
      "export function H(q: Q, rows: Row[]) {",
      "  const total = q.data?.total ?? 0;",
      "  const approved = q.data?.a ?? q.data?.b ?? 0;",
      "  const counted = rows.length === 0 ? 0 : count(rows[0]);",
      "  const total2 = rows.length === 0 ? 0 : count(rows[0]);",
      "  const offset = q.data?.offset ?? 0;",
      "  return total + approved + counted + total2 + offset;",
      "}",
      "export const I = (rows: Row[]) => { const total = rows.length === 0 ? 0 : count(rows[0]); return total; };",
    ].join("\n");
    const found = (file: string) =>
      readNumberFindings([{ file, text: planted }]).map(({ line }) => line);
    expect(found("src/features/x/planted.tsx")).toEqual([
      4, 5, 6, 7, 17, 18, 24, 25, 29, 31, 35, 36,
    ]);
  });
});
