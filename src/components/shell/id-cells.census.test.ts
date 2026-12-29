import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1582 — IDC-1, THE ID CELLS' CENSUS (INC-1529's class, after INC-1562). No admin table cell
 * draws a field named as an id (`row.<name>Id` or `row.<name>_id`) as its only text: an id is a
 * quiet second line beside a name or title, never the name itself.
 *
 * It reads every `.tsx` under src/features/admin* and src/components/shell (tests aside), and
 * looks inside each `cell:` body for an id drawn as text (`cell: (row) => row.xId`,
 * `{row.xId}` as a child, `<CutText text={row.xId} />`). A cell is a hit when every text it
 * draws is an id; a link or button whose only words are a translated action (Open ad) names
 * nothing and does not count. Attributes (`params=`, `data-*`, `key=`, `id=`, `to=`) are not text.
 *
 * It MISSES: an id copied into another variable before it is drawn; a cell built outside a
 * `cell:` body (a helper component); text drawn by a translation of the id. No allowance lines.
 */

const ROOTS = ["src/components/shell"];
const ID = String.raw`row\.[A-Za-z]*(?:Id|_id)\b`;
const ID_TEXT = new RegExp(
  String.raw`<CutText text=\{${ID}\} />|>\s*\{${ID}\}\s*<|^\(row\) =>\s*${ID}\s*,?\s*$`,
);
const OTHER_TEXT = new RegExp(
  String.raw`<CutText text=\{(?!${ID}\})|t\(|>[^<>{}\s][^<>{}]*<|>\s*\{(?!${ID}\})[^}]+\}\s*<`,
);

/** An action's words (a link or button whose only text is a translated verb, Open ad) name nothing. */
const ACTION = /(?<=>)\s*\{t\([^)]*\)\}\s*<\/(Link|Button|a)>/g;

/** Each `cell:` body: from `cell:` to the line where its brackets close. */
function cellBodies(source: string): string[] {
  const bodies: string[] = [];
  let at = source.indexOf("cell:");
  while (at !== -1) {
    let depth = 0,
      end = at + 5,
      opened = false;
    for (; end < source.length; end++) {
      const c = source[end];
      if (c === "(" || c === "{" || c === "[") {
        depth++;
        opened = true;
      } else if (c === ")" || c === "}" || c === "]") {
        if (depth === 0) break;
        depth--;
      } else if (opened && depth === 0 && c === ",") break;
    }
    bodies.push(source.slice(at + 5, end).trim());
    at = source.indexOf("cell:", end);
  }
  return bodies;
}

export function idOnlyCells(source: string): string[] {
  return cellBodies(source)
    .map((body) => body.replace(ACTION, "</$1>"))
    .filter((body) => ID_TEXT.test(body) && !OTHER_TEXT.test(body));
}

function files(): string[] {
  const admin = walkFiles(["src/features"], { ext: ["tsx"], skipTests: true }).filter((path) =>
    /src\/features\/admin[^/]*\//.test(path),
  );
  return [...admin, ...walkFiles(ROOTS, { ext: ["tsx"], skipTests: true })];
}

describe("IDC-1 no admin table cell draws an id as its only text", () => {
  it("IDC-1 every admin and shell table cell names its row by more than an id", () => {
    const found = files();
    expect(found.some((path) => path.endsWith("admin-safety/log-page.tsx"))).toBe(true);
    const hits = found.flatMap((path) =>
      idOnlyCells(readFileSync(path, "utf8")).map((body) => `${path}: ${body.slice(0, 80)}`),
    );
    expect(hits).toEqual([]);
  });

  it("IDC-2 a planted id-only cell is a hit, and the same cell with a title first is not", () => {
    expect(
      idOnlyCells("{ key: 'ad', cell: (row) => <CutText text={row.listingId} />, },"),
    ).toHaveLength(1);
    expect(idOnlyCells("{ key: 'ad', cell: (row) => row.listingId, },")).toHaveLength(1);
    expect(
      idOnlyCells(
        '{ cell: (row) => (<div><CutText text={row.listingId} /><Link to="/x">{t("open")}</Link></div>), },',
      ),
    ).toHaveLength(1);
    expect(
      idOnlyCells(
        "{ cell: (row) => (<div><CutText text={row.title} /><CutText text={row.listingId} /></div>), },",
      ),
    ).toEqual([]);
    expect(
      idOnlyCells("{ cell: (row) => <Link params={{ id: row.listingId }}>{t('open')}</Link>, },"),
    ).toEqual([]);
  });
});
