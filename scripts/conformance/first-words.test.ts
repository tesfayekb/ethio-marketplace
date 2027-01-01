import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";

import { amBase } from "../../src/i18n/locales/am-base";
import { enBase } from "../../src/i18n/locales/en-base";
import { ROUTE_BUDGETS_KIB } from "../route-budgets.mjs";
import { TREE_SCAN_MS } from "./kit";
import { SHELL_DRAWN, stringsCensus } from "./strings-layers";

/**
 * lovable-lpw (INC-1788) — WHAT EVERY VISITOR DOWNLOADS HAS A LIMIT OF ITS OWN.
 *
 * Each page's line in scripts/route-budgets.mjs rises with a named growth, and nothing read the sum:
 * in twelve days the home page's limit went from 236 to 254 KiB. Two causes, two rules here. The
 * words of the base part ride every page, and one import in the shell had carried the staff panel's
 * and the seller's refusals into it: so the base part has a ceiling, and a staff word may sit there
 * only when the shell itself draws it. And a page a visitor opens signed out has a cap the lanes
 * may not raise: a page that needs more takes something else out, or the operator gives the word.
 */

/** The base part's words, as they travel (gzip 6), in KiB: measured 1 January 2027, and half a KiB. */
const WORDS_MAX_KIB = { en: 8.5, am: 10.4 } as const;
/** The operator's caps in KiB (DEC-759): a page a visitor opens signed out never has a higher limit. */
const PUBLIC_CAP_KIB = 250;
/** An ad's page draws the photos, the map's place and the seller, so it has its own cap. */
const PUBLIC_CAP_OWN: Readonly<Record<string, number>> = { "/l/$slug": 280 };

const kib = (words: Record<string, string>) =>
  gzipSync(JSON.stringify(words), { level: 6 }).length / 1024;

/** The public pages whose limit is over the cap, one line each. */
function overCap(budgets: Record<string, { ceiling: number; public: boolean }>): string[] {
  return Object.entries(budgets)
    .filter(
      ([page, line]) => line.public && line.ceiling > (PUBLIC_CAP_OWN[page] ?? PUBLIC_CAP_KIB),
    )
    .map(([page, line]) => `${page}: ${line.ceiling} KiB`);
}

/** The staff words of the base part that no file of the shell names and no shell-drawn property holds. */
function strayStaffWords(root?: string): string[] {
  const census = stringsCensus(root);
  return [...census.home]
    .filter(([key, home]) => home === "base" && key.startsWith("admin."))
    .filter(([key]) => {
      const files = census.namedBy.get(key) ?? [];
      return !files.some(
        (file) =>
          file.startsWith("src/components/shell/") || SHELL_DRAWN.some((one) => one.file === file),
      );
    })
    .map(([key]) => key);
}

const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop() as string, { recursive: true, force: true });
});

describe("what every visitor downloads (INC-1788)", () => {
  it("FW-1 the base part's words stay under their ceiling in each language", () => {
    expect(kib(enBase)).toBeLessThan(WORDS_MAX_KIB.en);
    expect(kib(amBase)).toBeLessThan(WORDS_MAX_KIB.am);
    // The ceiling follows a saving: words that leave the base part lower it.
    expect(kib(enBase)).toBeGreaterThan(WORDS_MAX_KIB.en - 2);
    expect(kib(amBase)).toBeGreaterThan(WORDS_MAX_KIB.am - 2);
  });

  it(
    "FW-2 a staff word sits in the base part only when the shell draws it; a planted one is found",
    () => {
      expect(strayStaffWords()).toEqual([]);
      const root = mkdtempSync(join(tmpdir(), "first-words-"));
      temps.push(root);
      for (const [path, text] of Object.entries({
        "src/routes/__root.tsx": 'import "../features/shell";\nexport const Route = {};\n',
        "src/features/shell.tsx": 'import "./roles";\nexport const s = "a.shell";\n',
        "src/features/roles.ts": 'export const refused = "admin.roles.error.locked";\n',
        "src/i18n/locales/en-base.ts":
          'export const enBase = {\n  "a.shell": "x",\n  "admin.roles.error.locked": "x",\n} as const;\n',
      })) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), text);
      }
      expect(strayStaffWords(root)).toEqual(["admin.roles.error.locked"]);
    },
    TREE_SCAN_MS,
  );

  it("FW-3 no page a visitor opens signed out has a limit over the operator's cap; a planted one is found", () => {
    expect(overCap(ROUTE_BUDGETS_KIB)).toEqual([]);
    expect(
      overCap({
        "/": { ceiling: PUBLIC_CAP_KIB + 1, public: true },
        "/l/$slug": { ceiling: PUBLIC_CAP_OWN["/l/$slug"] ?? 0, public: true },
        "/admin/ai": { ceiling: 400, public: false },
      }),
    ).toEqual(["/: 251 KiB"]);
    expect(overCap({ "/l/$slug": { ceiling: 281, public: true } })).toEqual(["/l/$slug: 281 KiB"]);
  });
});
