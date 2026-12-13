import { test } from "./fixtures";
import { crawlArea } from "./helpers/failure-crawl-tests";

/**
 * DEC-459 (c), INC-1381, INC-1587 — the failure crawl: the staff console's translation, error and
 * operations pages, the part of the area `admin-system` (e2e/helpers/crawl-pages.ts) that is not
 * the safety console. The area held fifteen rows in one spec file, one 656 s group on one worker
 * against a 639 s ceiling (LWM-11); the safety console's rows run in
 * e2e/failure-crawl-admin-system-controls.spec.ts and -records.spec.ts, each row in exactly one
 * file (CFC-7).
 */
const SAFETY = "/admin/safety";
const crawl = crawlArea("admin-system");
const rows = crawl.rows.filter((row) => !row.route.startsWith(SAFETY));

test.describe("FAILURE CRAWL — the staff console's translation, error and operations pages (DEC-459 c)", () => {
  test.afterEach(() => crawl.cleanup());
  for (const row of rows)
    test(crawl.title(row), ({ page }, testInfo) => crawl.run(page, testInfo, row));
});
