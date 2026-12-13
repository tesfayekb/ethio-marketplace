import { test } from "./fixtures";
import { crawlArea } from "./helpers/failure-crawl-tests";

/**
 * DEC-459 (c), INC-1587 — the failure crawl: the safety console's records, the part of the area
 * `admin-system` (e2e/helpers/crawl-pages.ts) where the staff read what the screening did: the
 * overview, the log, the readings, the languages, the quality and the notices. The console's
 * controls run in e2e/failure-crawl-admin-system-controls.spec.ts, the rest of the area in
 * -site.spec.ts, each row in exactly one file (CFC-7).
 */
const RECORDS = [
  "/admin/safety",
  "/admin/safety/log",
  "/admin/safety/readings",
  "/admin/safety/languages",
  "/admin/safety/quality",
  "/admin/safety/notices",
];
const crawl = crawlArea("admin-system");
const rows = crawl.rows.filter((row) => RECORDS.includes(row.route));

test.describe("FAILURE CRAWL — the safety console's records: overview, log, readings, languages, quality and notices (DEC-459 c)", () => {
  test.afterEach(() => crawl.cleanup());
  for (const row of rows)
    test(crawl.title(row), ({ page }, testInfo) => crawl.run(page, testInfo, row));
});
