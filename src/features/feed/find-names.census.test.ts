import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * L5A2 — FNM, THE FIND'S NAMES HAVE ONE HOME EACH.
 *
 *  - The address names `pmin` and `pmax` are written in the find's description
 *    (src/features/feed/find-spec.ts) and the address grammar (src/lib/filter-param.ts) and nowhere
 *    else: a page that read `search.pmin` itself would read an untrusted address around
 *    `parseFind`.
 *  - The paths of the find engine's three routes (`/api/feed/count`, `/api/feed/filters`,
 *    `/api/rates`) are written in the feed's readers (src/features/feed/find-reads.ts) and nowhere
 *    else: a second caller would read an answer no shape has parsed.
 *
 * It reads every non-test `.ts`/`.tsx` under src/ but src/routes/api/ (the routes themselves) and
 * the two generated files nobody edits (the route tree and the door permissions). A name is found
 * as a whole word, a path as text. No allowance: the residue on the lane's base is 0. It MISSES a
 * name or a path assembled from parts at run time.
 */
const NAMES = /\b(?:pmin|pmax)\b/;
const NAME_HOMES = new Set(["src/features/feed/find-spec.ts", "src/lib/filter-param.ts"]);
const PATHS = ["/api/feed/count", "/api/feed/filters", "/api/rates"];
const PATH_HOMES = new Set(["src/features/feed/find-reads.ts"]);
const SKIP =
  /^src\/(?:routes\/api\/|routeTree\.gen\.ts$|features\/permissions\/door-permissions\.generated\.ts$)/;

/** Every `file:line what` where a find's name or a find route's path is written outside its home. */
export function strayFindNames(files: string[], root = process.cwd()): string[] {
  const hits: string[] = [];
  for (const path of files) {
    const file = relative(root, path).split("\\").join("/");
    if (SKIP.test(file)) continue;
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .forEach((line, index) => {
        if (!NAME_HOMES.has(file) && NAMES.test(line))
          hits.push(`${file}:${index + 1} names a find's address parameter`);
        if (!PATH_HOMES.has(file) && PATHS.some((route) => line.includes(route)))
          hits.push(`${file}:${index + 1} writes a find route's path`);
      });
  }
  return hits;
}

describe("the find's names have one home each (L5A2)", () => {
  it(
    "FNM-1 no file under src/ but the find's description and the address grammar names pmin or pmax, and none but the feed's readers writes the three routes' paths",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      console.log(`[find-names] files read: ${files.length}`);
      expect(files.length).toBeGreaterThan(0);
      expect(strayFindNames(files)).toEqual([]);
      // The homes hold what the census guards: a census of names nobody writes would prove nothing.
      const text = (file: string) => readFileSync(file, "utf8");
      expect(NAMES.test(text("src/features/feed/find-spec.ts"))).toBe(true);
      for (const route of PATHS) expect(text("src/features/feed/find-reads.ts")).toContain(route);
    },
    TREE_SCAN_MS,
  );

  it("FNM-2 a planted name and a planted path are named by file and line; the homes, the routes and the generated files are not", () => {
    const dir = "node_modules/.cache/fnm-2";
    // Assembled, so this file itself holds no whole name on a line the census would read.
    const name = "pm" + "in";
    const route = "/api/feed/" + "count";
    const write = (file: string, text: string) => {
      mkdirSync(`${dir}/${file}`.replace(/\/[^/]+$/, ""), { recursive: true });
      writeFileSync(`${dir}/${file}`, text);
      return `${dir}/${file}`;
    };
    try {
      const files = [
        write("src/routes/index.tsx", `const a = 1;\nconst low = search["${name}"];\n`),
        write(
          "src/features/ad-page/approx.ts",
          `callRoute("${route}?x=1");\ncallRoute("/api/rates");\n`,
        ),
        write("src/features/feed/find-spec.ts", `out["${name}"] = min;\n`),
        write("src/lib/filter-param.ts", `// ${name} and pmax\n`),
        write("src/features/feed/find-reads.ts", `const COUNT = "${route}";\n`),
        write(
          "src/routes/api/feed.count.ts",
          `const PATH = "${route}"; const q = { ${name}: 1 };\n`,
        ),
        write("src/routeTree.gen.ts", `"${route}": typeof Route;\n`),
        write("src/features/permissions/door-permissions.generated.ts", `"${route}"\n`),
        write("src/features/feed/other.ts", `const spminx = 1; // no whole name here\n`),
      ];
      expect(strayFindNames(files, dir)).toEqual([
        "src/routes/index.tsx:2 names a find's address parameter",
        "src/features/ad-page/approx.ts:1 writes a find route's path",
        "src/features/ad-page/approx.ts:2 writes a find route's path",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
