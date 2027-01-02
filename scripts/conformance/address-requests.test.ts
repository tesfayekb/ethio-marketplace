import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { addressFindings, addressRoutes, readFiles } from "./address-requests";
import { TREE_SCAN_MS, walkFiles } from "./kit";

/** INC-1768 (cursor-stage3-x4) — a direct request to an address-dialled route has its own address. */
const root = process.cwd();
const routeFiles = () =>
  readFiles(walkFiles([join(root, "src/routes")], { ext: ["ts"], skipTests: true }), root);
const testFiles = () => readFiles(walkFiles([join(root, "e2e")], { ext: ["ts"] }), root);

describe("CF-ADDR — browser tests bring their own address", () => {
  it(
    "CF-ADDR-1 the address-dialled routes are read from defineRoute's rate, by method",
    () => {
      expect([...addressRoutes(routeFiles())].sort()).toEqual([
        "GET /api/feed/cards",
        "GET /api/feed/count",
        "GET /api/search",
        "POST /api/error-reports",
        "POST /api/public/contact",
        "POST /api/public/contact/confirm",
        "POST /api/public/unsubscribe",
        "POST /api/robot-check",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-ADDR-2 no browser test sends one of them a direct request with no address of its own",
    () => {
      const files = testFiles();
      const routes = addressRoutes(routeFiles());
      expect(addressFindings(files, routes)).toEqual([]);
      // Not vacuous: the tree's own requests are read, and one of them without its address is found.
      const spec = "e2e/staff-inbox.spec.ts";
      const bare = (files.get(spec) ?? "").replaceAll("x-forwarded-for", "x-other");
      expect(addressFindings(new Map([[spec, bare]]), routes)).toHaveLength(1);
    },
    TREE_SCAN_MS,
  );

  it("CF-ADDR-3 a planted request without an address is found, by literal, constant and parameter; with one it is not", () => {
    const routes = new Set(["POST /api/error-reports", "GET /api/search"]);
    const planted = [
      'const REPORTS = "/api/error-reports";',
      'const fromHere = { "x-forwarded-for": "198.51.100.1-x" };',
      "await request.post(REPORTS, { data: {} });",
      "await page.request.fetch(`${REPORTS}?n=${n}`, { method: 'POST' });",
      'async function ask(path: "/api/search" | "/api/feed") {',
      "  await request.get(`${path}?q=${q}`);",
      "}",
      "await request.post(REPORTS, { headers: fromHere });",
      "await request.post(REPORTS, { headers: { ...fromHere, Accept: 'x' } });",
      'await request.get("/api/search", { headers: { "x-e2e-catalog-find-key": tag } });',
      "await request.get(REPORTS);",
    ].join("\n");
    expect(addressFindings(new Map([["e2e/planted.spec.ts", planted]]), routes)).toEqual([
      "e2e/planted.spec.ts:3 POST /api/error-reports",
      "e2e/planted.spec.ts:4 POST /api/error-reports",
      "e2e/planted.spec.ts:6 GET /api/search",
    ]);
  });
});
