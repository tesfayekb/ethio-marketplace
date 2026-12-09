import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { report, TREE_SCAN_MS } from "./kit";
import { treeWalkFaults, walkFaults } from "./registry-walks";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const HEAD = `import { expect, test } from "./fixtures";
import { ADMIN_SECTIONS } from "../src/features/admin/sections";
import { parts } from "./helpers/parts";
import { gotoReady } from "./helpers/ui";
const PATHS = ADMIN_SECTIONS.map((section) => section.path);
`;

describe("the walks census (INC-1556, INC-1560)", () => {
  it("CF-WALK-1 a walk of an open-ended slice of the registry in one test is refused (OLS-10's form)", () => {
    const text = `${HEAD}async function walk(page, paths) { for (const path of paths) { await gotoReady(page, path); } }
test("the rest", async ({ page }) => { await walk(page, PATHS.slice(12)); });`;
    expect(walkFaults("e2e/planted.spec.ts", text).map((f) => f.why)).toEqual([
      "walks PATHS in one test, outside parts()",
    ]);
  });

  it("CF-WALK-2 a walk of the whole registry in one test is refused (AG-1's form)", () => {
    const text = `${HEAD}test("every section", async ({ page }) => {
  for (const section of ADMIN_SECTIONS) { await gotoReady(page, section.path); }
});`;
    expect(walkFaults("e2e/planted.spec.ts", text).map((f) => f.why)).toEqual([
      "walks ADMIN_SECTIONS in one test, outside parts()",
    ]);
  });

  it("CF-WALK-3 seven literal routes walked in one test are refused (UG-9's form)", () => {
    const text = `${HEAD}test("member routes", async ({ page }) => {
  const routes = [["/a", "a"], ["/b", "b"], ["/c", "c"], ["/d", "d"], ["/e", "e"], ["/f", "f"], ["/g", "g"]] as const;
  for (const [route] of routes) { await gotoReady(page, route); }
});`;
    expect(walkFaults("e2e/planted.spec.ts", text).map((f) => f.why)).toEqual([
      "walks 7 literal routes in one test (at most 6)",
    ]);
  });

  it("CF-WALK-4 sixteen literal routes passed to a same-file walker are refused (the phone frame's form)", () => {
    const routes = Array.from({ length: 16 }, (_, i) => `"/admin/r${i}"`).join(", ");
    const text = `${HEAD}async function checkRoutes(page, routes) { for (const route of routes) { await gotoReady(page, route); } }
test("super admin routes fit", async ({ page }) => { await checkRoutes(page, [${routes}]); });`;
    expect(walkFaults("e2e/planted.spec.ts", text).map((f) => f.why)).toEqual([
      "walks 16 literal routes in one test (at most 6)",
    ]);
  });

  it("CF-WALK-5 a walk declared one test a part through parts() passes", () => {
    const text = `${HEAD}async function walk(page, paths) { for (const path of paths) { await gotoReady(page, path); } }
for (const [index, part] of parts(PATHS, 3).entries())
  test(\`slots part \${index + 1}\`, async ({ page }) => { await walk(page, part); });
for (const part of parts(ADMIN_SECTIONS, 6))
  test("guides part", async ({ page }) => { for (const section of part) { await gotoReady(page, section.path); } });`;
    expect(walkFaults("e2e/planted.spec.ts", text)).toEqual([]);
  });

  it("CF-WALK-6 a walk of six literal routes in one test passes, and a list of widths is no list of routes", () => {
    const text = `${HEAD}const WALK = [320, 360, 390, 430, 600, 767, 768, 834, 1023, 1024, 1280, 1440, 1920];
test("six", async ({ page }) => {
  for (const route of ["/a", "/b", "/c", "/d", "/e", "/f"]) { await page.goto(route); }
});
test("widths", async ({ page }) => { for (const width of WALK) { await gotoReady(page, "/"); } });`;
    expect(walkFaults("e2e/planted.spec.ts", text)).toEqual([]);
  });

  it("CF-WALK-7 a file-level loop declaring one test a row passes, and a loop with no navigation is no walk", () => {
    const text = `${HEAD}for (const section of ADMIN_SECTIONS) test(\`row \${section.id}\`, async ({ page }) => { await gotoReady(page, section.path); });
test("rail", async ({ page }) => { for (const section of ADMIN_SECTIONS) { expect(section.id).toBeTruthy(); } });`;
    expect(walkFaults("e2e/planted.spec.ts", text)).toEqual([]);
  });

  it("CF-WALK-8 a group of the registry walked in one test passes once the test bounds it by MOST_PAGES, and is refused without", () => {
    const body = (bound: string) => `${HEAD}import { MOST_PAGES } from "./helpers/parts";
test("the group", async ({ page }) => {
  const grouped = ADMIN_SECTIONS.filter((s) => s.group === "categories");
  ${bound}
  const visible = grouped.filter((s) => s.id !== "images");
  for (const section of visible) { await page.goto(section.path); }
});`;
    expect(
      walkFaults(
        "e2e/planted.spec.ts",
        body("expect(grouped.length).toBeLessThanOrEqual(MOST_PAGES);"),
      ),
    ).toEqual([]);
    expect(walkFaults("e2e/planted.spec.ts", body("")).map((f) => f.why)).toEqual([
      "walks visible in one test, outside parts()",
    ]);
  });

  it(
    "CF-WALK-9 the census on the tree finds no fault: every browser spec walks a growing list in bounded parts",
    () => {
      const faults = treeWalkFaults(ROOT);
      expect(
        report(
          faults.map((fault) => ({
            file: fault.file,
            line: fault.line,
            what: `${fault.test} — ${fault.why}`,
          })),
        ),
      ).toBe("");
    },
    TREE_SCAN_MS,
  );
});
