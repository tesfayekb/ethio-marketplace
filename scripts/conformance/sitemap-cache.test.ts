import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { readAllowlist, report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * INC-1392 (cursor bundle C4) — A SITEMAP ROUTE'S DATABASE WORK IS VERSION-CACHED. A sitemap is read by
 * crawlers that come in bursts and over every page, so a route under `src/routes/sitemap*.ts` that
 * reads the database (an `.rpc(` or a `.from(` call) goes through `versionCache`
 * (`src/server/version-cache.ts`), as the category tree and the pages file do. CF-SITEMAP-CACHE-1
 * reads every sitemap route; an exception is an allowlist line `file | reason | until`.
 * CF-SITEMAP-CACHE-2 plants a route that reads without the cache and one that reads through it.
 */

const ALLOWLIST = "scripts/conformance/sitemap-cache-allowlist.txt";

type Finding = { file: string; line: number };

/** The files that read the database (an `.rpc(` or `.from(` call) and never name `versionCache`. */
function uncached(files: string[]): Finding[] {
  const found: Finding[] = [];
  for (const file of files) {
    let firstRead: number | null = null;
    let cached = false;
    visitTs(file, (node, source) => {
      if (ts.isIdentifier(node) && node.text === "versionCache") cached = true;
      if (
        firstRead === null &&
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        (node.expression.name.text === "rpc" || node.expression.name.text === "from")
      )
        firstRead = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    });
    if (firstRead !== null && !cached) found.push({ file, line: firstRead });
  }
  return found;
}

const routes = walkFiles(["src/routes"], { ext: ["ts"], skipTests: true }).filter((file) =>
  /\/sitemap[^/]*\.ts$/.test(file),
);
const census = uncached(routes);
const allowances = readAllowlist(
  ALLOWLIST,
  census.map((hit) => hit.file),
);

describe("a sitemap route's database work is version-cached (INC-1392)", () => {
  it(
    "CF-SITEMAP-CACHE-1 every sitemap route that reads the database goes through versionCache or has an allowlist line",
    () => {
      console.log(
        `[CF-SITEMAP-CACHE-1] sitemap routes: ${routes.length}; reading without the cache: ${census.length}; allowlist: ${allowances.size}`,
      );
      expect(routes.length).toBeGreaterThanOrEqual(3);
      expect(
        report(
          census
            .filter((hit) => !allowances.has(hit.file))
            .map((hit) => ({
              file: hit.file,
              line: hit.line,
              what: "reads the database and never names versionCache",
            })),
        ),
      ).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-SITEMAP-CACHE-2 a planted read without the cache is reported; a read through versionCache and a route with no read are not", () => {
    const dir = mkdtempSync(join(tmpdir(), "sitemap-cache-"));
    const bare = join(dir, "bare.ts");
    const held = join(dir, "held.ts");
    const none = join(dir, "none.ts");
    try {
      writeFileSync(bare, 'const a = 1;\nawait supabase.rpc("sitemap_listing_count");\n');
      writeFileSync(
        held,
        'const H = versionCache({ ttlMs: 0, max: 1 });\nawait H.get(1, v, () => supabase.from("t"));\n',
      );
      writeFileSync(none, "export const x = 1;\n");
      expect(uncached([bare, held, none])).toEqual([{ file: bare, line: 2 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
