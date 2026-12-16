import { test } from "./fixtures";
import { crawlArea } from "./helpers/failure-crawl-tests";

/**
 * DEC-459 (c), INC-1587 — the failure crawl: the safety console's controls, the part of the area
 * `admin-system` (e2e/helpers/crawl-pages.ts) where the staff set the screening's dials, policy,
 * exceptions and emergency stop. The console's other pages run in
 * e2e/failure-crawl-admin-system-records.spec.ts, the rest of the area in -site.spec.ts, each row
 * in exactly one file (CFC-7).
 */
const CONTROLS = [
  "/admin/safety/dials",
  "/admin/safety/policy",
  "/admin/safety/words",
  "/admin/safety/exceptions",
  "/admin/safety-stop",
];
const crawl = crawlArea("admin-system");
const rows = crawl.rows.filter((row) => CONTROLS.includes(row.route));

test.describe("FAILURE CRAWL — the safety console's controls: dials, policy, words, exceptions and stop (DEC-459 c)", () => {
  test.afterEach(() => crawl.cleanup());
  for (const row of rows)
    test(crawl.title(row), ({ page }, testInfo) => crawl.run(page, testInfo, row));
});
