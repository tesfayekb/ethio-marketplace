import { test } from "./fixtures";
import { crawlArea } from "./helpers/failure-crawl-tests";

/** DEC-459 (c), INC-1381 — the failure crawl: the staff console's legal pages (e2e/helpers/crawl-pages.ts, area `admin-legal`). */
const crawl = crawlArea("admin-legal");

test.describe("FAILURE CRAWL — the staff console's legal pages (DEC-459 c)", () => {
  test.afterEach(() => crawl.cleanup());
  for (const row of crawl.rows)
    test(crawl.title(row), ({ page }, testInfo) => crawl.run(page, testInfo, row));
});
