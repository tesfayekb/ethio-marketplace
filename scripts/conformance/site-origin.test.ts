import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { codeOf, readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";

/**
 * Cursor stage 5, lane C-2 (INC-1440) — THE SITE ORIGIN IN WRITTEN ADDRESSES (SIO-5, SIO-6). An
 * address the server writes into a sitemap, a notice or a QR code is built on `siteOrigin`
 * (src/server/site-origin.ts): the request's own origin when its host is one of the site's, the
 * canonical one otherwise. No other file under src/routes/ or src/server/ reads the `.origin` of
 * the request's URL (`new URL(request.url).origin`, `getRequestUrl().origin`). The two that do
 * stand on the allowlist, each with its reason. Each rule is proven on a planted file through the
 * same function.
 */

const ROOT = process.cwd();
const ALLOWLIST = "scripts/conformance/site-origin-allowlist.txt";
const MECHANISM = "src/server/site-origin.ts";

type SourceFile = { file: string; text: string };

/** The request's URL taken as an object: TanStack's `getRequestUrl()`, or `new URL(<request>.url)`. */
const REQUEST_URL = /\bgetRequestUrl\s*\(|\bnew\s+URL\(\s*[\w$.]*\b(?:request|req)\.url\b/;
const ORIGIN = /\.origin\b/;

/** The files that take the origin of the request's URL, by their first `.origin` line; the mechanism is not one. */
function originReaders(files: readonly SourceFile[]): Array<{ file: string; line: number }> {
  return files.flatMap(({ file, text }) => {
    if (file === MECHANISM) return [];
    const code = codeOf(text);
    if (!REQUEST_URL.test(code)) return [];
    const at = code.split("\n").findIndex((line) => ORIGIN.test(line));
    return at === -1 ? [] : [{ file, line: at + 1 }];
  });
}

const treeFiles = (): SourceFile[] =>
  walkFiles([`${ROOT}/src/routes`, `${ROOT}/src/server`], {
    ext: ["ts", "tsx"],
    skipTests: true,
  }).map((path) => ({
    file: path.slice(ROOT.length + 1),
    text: readFileSync(path, "utf8"),
  }));

describe("the site origin in written addresses (INC-1440)", () => {
  it(
    "SIO-5 no file under src/routes/ or src/server/ but the mechanism reads the origin of the request's URL, unless an allowlist line names it",
    { timeout: TREE_SCAN_MS },
    () => {
      const found = originReaders(treeFiles());
      const allowances = readAllowlist(
        ALLOWLIST,
        found.map(({ file }) => file),
        { permanent: true },
      );
      expect(found.filter(({ file }) => !allowances.has(file))).toEqual([]);
      // the two lines stand for files that read it: with nothing found, both are stale
      const none = found.map(({ file }) => file).slice(0, 0);
      expect(() => readAllowlist(ALLOWLIST, none, { permanent: true })).toThrow("stale allowance");
    },
  );

  it("SIO-6 a planted route that takes the origin of its request is found; one on siteOrigin, one that reads only a path, a comment and the mechanism itself are not", () => {
    const planted: SourceFile[] = [
      {
        file: "src/routes/planted-a.ts",
        text: 'import { x } from "y";\nconst base = new URL(ctx.request.url).origin;\n',
      },
      {
        file: "src/routes/planted-b.ts",
        text: "const url = getRequestUrl();\nconst a = 1;\nconst base = url.origin;\n",
      },
      {
        file: "src/server/planted-c.ts",
        text: "const url = new URL(request.url);\nreturn `${url.origin}/l/1`;\n",
      },
      {
        file: "src/routes/planted-ok-1.ts",
        text: 'import { siteOrigin } from "@/server/site-origin";\nconst base = siteOrigin(ctx.request);\n',
      },
      {
        file: "src/routes/planted-ok-2.ts",
        text: "const path = new URL(request.url).pathname;\n",
      },
      {
        file: "src/routes/planted-ok-3.ts",
        text: "// the base was new URL(request.url).origin once\n/* getRequestUrl().origin */\nconst a = 1;\n",
      },
      {
        file: MECHANISM,
        text: "const url = new URL(request.url);\nreturn url.origin;\n",
      },
    ];
    expect(originReaders(planted)).toEqual([
      { file: "src/routes/planted-a.ts", line: 2 },
      { file: "src/routes/planted-b.ts", line: 3 },
      { file: "src/server/planted-c.ts", line: 2 },
    ]);
  });
});
