import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { codeOf, readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";

/**
 * Cursor stage 5, lane C-2 (INC-1440) — THE SITE ORIGIN IN WRITTEN ADDRESSES (SIO-5, SIO-6). An
 * address the server writes into a sitemap, a notice or a QR code is built on `siteOrigin`
 * (src/server/site-origin.ts): the request's own origin when its host is one of the site's, the
 * canonical one otherwise. No other file under src/routes/ or src/server/ reads the `.origin` of
 * the request's URL (`new URL(request.url).origin`, `getRequestUrl().origin`, a name bound to
 * either, or `{ origin }` taken from either); another URL's origin in the same file (the photo
 * server's, the browser's own) is not the request's. A file that does stands on the allowlist with
 * its reason. Each rule is proven on a planted file through the same function.
 */

const ROOT = process.cwd();
const ALLOWLIST = "scripts/conformance/site-origin-allowlist.txt";
const MECHANISM = "src/server/site-origin.ts";

type SourceFile = { file: string; text: string };

/** The request's URL taken as an object: TanStack's `getRequestUrl()`, or `new URL(<request>.url)`. */
const REQUEST_URL = String.raw`(?:\bgetRequestUrl\s*\(\s*\)|\bnew\s+URL\(\s*[\w$.]*\b(?:request|req)\.url\s*\))`;
/** `<the request's URL>.origin` in one expression. */
const DIRECT = new RegExp(String.raw`${REQUEST_URL}\s*\.origin\b`);
/** `{ origin } = <the request's URL>`: its origin taken apart. */
const TAKEN = new RegExp(String.raw`\{[^}]*\borigin\b[^}]*\}\s*=\s*${REQUEST_URL}`);
/** A name bound to the request's URL: `const url = getRequestUrl()`. */
const BOUND = new RegExp(String.raw`\b(?:const|let|var)\s+([\w$]+)\s*=\s*${REQUEST_URL}`, "g");

/** `<name>.origin` for one of the names bound to the request's URL; null when none is bound. */
function boundOrigin(code: string): RegExp | null {
  const names = [...code.matchAll(BOUND)].map(([, name]) => (name ?? "").replace(/\$/g, "\\$"));
  return names.length === 0
    ? null
    : new RegExp(String.raw`(?<![\w$.])(?:${names.join("|")})\s*\.origin\b`);
}

/** The files that take the origin of the request's URL, by their first such line; the mechanism is not one. */
function originReaders(files: readonly SourceFile[]): Array<{ file: string; line: number }> {
  return files.flatMap(({ file, text }) => {
    if (file === MECHANISM) return [];
    const code = codeOf(text);
    const named = boundOrigin(code);
    const at = code
      .split("\n")
      .findIndex((line) => DIRECT.test(line) || TAKEN.test(line) || named?.test(line) === true);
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
      // each line stands for a file that reads it: with nothing found, every line is stale
      const none = found.map(({ file }) => file).slice(0, 0);
      expect(() => readAllowlist(ALLOWLIST, none, { permanent: true })).toThrow("stale allowance");
    },
  );

  it("SIO-6 a planted route that takes the origin of its request is found; one on siteOrigin, one that reads only a path, one that reads another URL's origin, a comment and the mechanism itself are not", () => {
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
        file: "src/routes/planted-d.ts",
        text: "const a = 1;\nconst { origin, pathname } = getRequestUrl();\n",
      },
      {
        file: "src/routes/planted-ok-4.ts",
        text: "const url = getRequestUrl();\nconst path = url.pathname;\nconst photo = new URL(project.url).origin;\nconst here = window.location.origin;\n",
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
      { file: "src/routes/planted-d.ts", line: 2 },
    ]);
  });
});
