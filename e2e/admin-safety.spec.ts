import type { Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { dateFormatter, formatNumber } from "../src/lib/format";
import { fill } from "../src/lib/fill";
import { ownValue } from "../src/lib/own-key";
import { formatCountryName } from "../src/lib/reader-locale";
import { relativeTime } from "../src/lib/relative-time";
import type { MessageKey } from "../src/i18n";
import {
  BAND_KEY,
  DECISION_KEY,
  FAILURE_KEY,
  STAGE_KEY,
} from "../src/features/admin-safety/overview-words";
import { DIAL_WORDS } from "../src/features/admin-safety/dial-words";
import { POLICY_WORDS } from "../src/features/admin-safety/policy-words";
import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { CRAWL_WIDTHS } from "./helpers/failure-crawl";
import { isCardTwin } from "./helpers/layout";
import { RUN, rand, stopPageBeforePurge } from "./helpers/posting";
import { reapRoles } from "./helpers/screening-moves";
import { asStaff, signInStaff } from "./helpers/staff-factor";
import {
  expectNoHorizontalOverflow,
  gotoReady,
  menuIsOverlay,
  openRailScope,
  settled,
  stepUpIfPrompted,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, grantRole, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * Stage 2 screens, part A — the four AI and safety pages against their real doors.
 * Form: SV-6 (e2e/admin-services.spec.ts): a staff writer's save, second factor and read-back.
 * ASF-4 and ASF-5 change shared screening state and therefore run alone in the serial lane.
 * No test seals a dial, opens a market, reads a table as a staff member or holds a real pass mark.
 */

type WaitingRow = { count: number; oldest_seconds: number | null };
type OverviewAnswer = {
  jobs_waiting: { stage: string; band: string; count: number }[];
  jobs_failed: {
    count: number;
    rows: {
      job_id: string;
      listing_id: string;
      stage: string;
      tries: number;
      failure: string | null;
      at: string;
    }[];
  };
  decided_1d: { decision: string; count: number }[];
  decided_7d: { decision: string; count: number }[];
  automatic_7d: number;
  person_7d: number;
  automatic_share_7d: number | null;
  held: WaitingRow;
  appeals_for_person: WaitingRow;
  blocked_1d: number;
  switches: { site: boolean | null; markets: { country: string; on: boolean }[] };
  pass_marks_set: boolean;
};

type DialAnswer = {
  dial: string;
  country: string | null;
  is_switch: boolean;
  sealed: boolean;
  private: boolean;
  set?: boolean;
  value?: number;
  floor?: number;
  ceiling?: number;
};

type PolicyAnswer = { code: string; kind: string; country: string | null; active: boolean };

const TABLE_BOUNDARY = 1024;

function mappedWord(map: Readonly<Record<string, MessageKey>>, value: string): string {
  const key = ownValue(map, value);
  return key === undefined ? value : en[key];
}

function twinId(page: Page, id: string): string {
  return isCardTwin(page, TABLE_BOUNDARY) ? `${id}-card` : id;
}

function expectedDialRows(dials: readonly DialAnswer[], markets: readonly string[]): DialAnswer[] {
  const rows: DialAnswer[] = [];
  for (const site of dials.filter((row) => row.country === null)) {
    rows.push(site);
    for (const country of markets) {
      rows.push(
        dials.find((row) => row.dial === site.dial && row.country === country) ?? {
          ...site,
          country,
        },
      );
    }
  }
  for (const orphan of dials.filter(
    (row) =>
      row.country !== null &&
      !dials.some((site) => site.dial === row.dial && site.country === null),
  )) {
    rows.push(orphan);
  }
  return rows;
}

test.describe("AI AND SAFETY — the Stage 2 screens at their real doors", () => {
  const roles: string[] = [];
  const policyCodes: string[] = [];

  test.afterEach(async ({ page }) => {
    if (policyCodes.length > 0) {
      await stopPageBeforePurge(page);
      for (const code of policyCodes.splice(0)) {
        const removed = await adminClient().from("screening_policy").delete().eq("code", code);
        if (removed.error) {
          throw new Error(`[e2e:asf] removing policy ${code} failed: ${removed.error.message}`);
        }
      }
    }
    await reapRoles(roles);
  });

  test("ASF-1 Overview opens from the admin menu and draws its staff caller's door answer at 360, 768 and 1280", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantScratchRole(account.id, [["screening", "view"]], roles);
    const reader = await asStaff(account);
    const answered = await reader.rpc("admin_screening_overview");
    expect(answered.error, "ASF-1: the staff member's overview door").toBeNull();
    const overview = answered.data as OverviewAnswer;

    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    const menu = await openRailScope(page);
    if (menuIsOverlay(page)) {
      await menu.getByTestId("rail-item-ad-safety").click();
    } else {
      await menu.getByTestId("admin-group-services").hover();
      const panel = page.getByTestId("submenu-panel");
      await expect(panel.getByTestId("rail-item-ad-safety")).toBeVisible({ timeout: 15_000 });
      await settled(page);
      await panel.getByTestId("rail-item-ad-safety").click();
    }
    await expect(page).toHaveURL(/\/admin\/safety$/);
    await waitForHydration(page);
    await expect(page.getByTestId("admin-section-safety")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("safety-overview-failed-pagination-size").selectOption("50");

    const on = overview.switches.markets.filter((market) => market.on).length;
    await expect(page.getByTestId("safety-overview-switch-site")).toContainText(
      overview.switches.markets.length === 0
        ? en["admin.safety.overview.noMarkets"]
        : fill(en["admin.safety.overview.marketsOnCount"], {
            on: formatNumber(on, "en"),
            total: formatNumber(overview.switches.markets.length, "en"),
          }),
    );
    await expect(page.getByTestId("safety-overview-pass-marks")).toContainText(
      en[
        overview.pass_marks_set
          ? "admin.safety.overview.passMarksSet"
          : "admin.safety.overview.passMarksUnset"
      ],
    );

    const waitingText = (row: WaitingRow) =>
      row.oldest_seconds === null || row.count === 0
        ? formatNumber(row.count, "en")
        : fill(en["admin.safety.overview.waitingOldest"], {
            count: formatNumber(row.count, "en"),
            oldest: relativeTime(
              new Date(Date.now() - row.oldest_seconds * 1000).toISOString(),
              "en",
            ),
          });
    await expect(page.getByTestId("safety-overview-held")).toContainText(
      waitingText(overview.held),
    );
    await expect(page.getByTestId("safety-overview-appeals")).toContainText(
      waitingText(overview.appeals_for_person),
    );

    for (const [period, rows] of [
      ["1d", overview.decided_1d],
      ["7d", overview.decided_7d],
    ] as const) {
      const tile = page.getByTestId(`safety-overview-decided-${period}`);
      if (rows.length === 0) {
        await expect(tile).toContainText(en["admin.safety.overview.noDecisions"]);
      }
      for (const row of rows) {
        await expect(page.getByTestId(`safety-overview-decision-${row.decision}`)).toHaveText(
          fill(en["admin.safety.overview.decisionCount"], {
            decision: mappedWord(DECISION_KEY, row.decision),
            count: formatNumber(row.count, "en"),
          }),
        );
      }
    }

    await expect(page.getByTestId("safety-overview-share")).toContainText(
      overview.automatic_share_7d === null
        ? en["admin.safety.overview.shareNone"]
        : fill(en["admin.safety.overview.shareValue"], {
            percent: formatNumber(overview.automatic_share_7d, "en", "percent"),
            automatic: formatNumber(overview.automatic_7d, "en"),
            person: formatNumber(overview.person_7d, "en"),
          }),
    );
    await expect(page.getByTestId("safety-overview-blocked")).toContainText(
      formatNumber(overview.blocked_1d, "en"),
    );
    for (const market of overview.switches.markets) {
      await expect(page.getByTestId(`safety-overview-market-${market.country}`)).toHaveText(
        fill(en["admin.safety.overview.marketState"], {
          market: formatCountryName(market.country, "en"),
          state: en[market.on ? "admin.safety.overview.on" : "admin.safety.overview.off"],
        }),
      );
    }
    if (overview.jobs_waiting.length === 0) {
      await expect(page.getByTestId("safety-overview-waiting-empty")).toHaveText(
        en["admin.safety.overview.waitingNone"],
      );
    }
    for (const row of overview.jobs_waiting) {
      await expect(page.getByTestId(`safety-overview-waiting-${row.stage}-${row.band}`)).toHaveText(
        fill(en["admin.safety.overview.waitingBand"], {
          band: mappedWord(BAND_KEY, row.band),
          count: formatNumber(row.count, "en"),
        }),
      );
    }

    await expect(page.getByTestId("safety-overview-failed-header")).toContainText(
      fill(en["admin.safety.overview.failed"], {
        count: formatNumber(overview.jobs_failed.count, "en"),
      }),
    );
    if (overview.jobs_failed.rows.length === 0) {
      await expect(page.getByTestId("safety-overview-failed-empty")).toHaveText(
        en["admin.safety.overview.failedNone"],
      );
    }
    for (const row of overview.jobs_failed.rows) {
      const drawn = page.getByTestId(twinId(page, `safety-overview-failed-${row.job_id}`));
      await expect(drawn).toContainText(mappedWord(STAGE_KEY, row.stage));
      await expect(drawn).toContainText(formatNumber(row.tries, "en"));
      await expect(drawn).toContainText(
        row.failure === null
          ? en["admin.safety.overview.failureNoneRecorded"]
          : mappedWord(FAILURE_KEY, row.failure),
      );
      await expect(drawn).toContainText(
        dateFormatter("dayTimeNumeric", "en").format(new Date(row.at)),
      );
    }

    for (const width of CRAWL_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await settled(page);
      await expectNoHorizontalOverflow(page);
      const cut = await page.evaluate(() => {
        const width = window.innerWidth;
        const found: string[] = [];
        const controls = document.querySelectorAll(
          'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="menuitem"]',
        );
        for (const element of Array.from(controls)) {
          if (!(element instanceof HTMLElement)) continue;
          if (!element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          const box = element.getBoundingClientRect();
          if (box.width <= 1 || box.height <= 1) continue;
          if (box.right <= 0 || box.left >= width) continue;
          if (box.left >= -0.5 && box.right <= width + 0.5) continue;
          let clipped = false;
          for (let up = element.parentElement; up !== null; up = up.parentElement) {
            const overflow = getComputedStyle(up).overflowX;
            if (overflow !== "visible" && up.scrollWidth > up.clientWidth + 1) {
              clipped = true;
              break;
            }
          }
          if (!clipped) found.push(element.getAttribute("data-testid") ?? element.tagName);
        }
        return found;
      });
      expect(cut, `ASF-1: a control leaves the page at ${width}`).toEqual([]);
    }
  });

  test("ASF-2 a staff member with no screening permission sees neither menu item and all four addresses answer the shell refusal", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantRole(account.id, "moderator");
    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    const menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-item-ad-safety")).toHaveCount(0);
    await expect(menu.getByTestId("rail-item-ad-safetyStop")).toHaveCount(0);
    if (!menuIsOverlay(page) && (await menu.getByTestId("admin-group-services").count()) > 0) {
      await menu.getByTestId("admin-group-services").hover();
      const panel = page.getByTestId("submenu-panel");
      await expect(panel.getByTestId("rail-item-ad-safety")).toHaveCount(0);
      await expect(panel.getByTestId("rail-item-ad-safetyStop")).toHaveCount(0);
    }

    for (const path of [
      "/admin/safety",
      "/admin/safety/dials",
      "/admin/safety/policy",
      "/admin/safety-stop",
    ]) {
      await gotoReady(page, path);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText(en["admin.accessDenied"])).toBeVisible();
    }
  });

  test("ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer", async ({
    page,
  }) => {
    const viewer = await leaseUser();
    const holder = await leaseUser();
    await grantScratchRole(viewer.id, [["screening", "view"]], roles);
    await grantScratchRole(
      holder.id,
      [
        ["screening", "view"],
        ["screening", "dials"],
      ],
      roles,
    );
    const viewerReader = await asStaff(viewer);
    const holderReader = await asStaff(holder);
    const [dialsAnswer, overviewAnswer, holderDialsAnswer] = await Promise.all([
      viewerReader.rpc("admin_screening_dials"),
      viewerReader.rpc("admin_screening_overview"),
      holderReader.rpc("admin_screening_dials"),
    ]);
    expect(dialsAnswer.error, "ASF-3: the viewer's dials door").toBeNull();
    expect(overviewAnswer.error, "ASF-3: the viewer's overview door").toBeNull();
    expect(holderDialsAnswer.error, "ASF-3: the holder's dials door").toBeNull();
    const dials = dialsAnswer.data as DialAnswer[];
    const overview = overviewAnswer.data as OverviewAnswer;
    const holderDials = holderDialsAnswer.data as DialAnswer[];

    await signInStaff(page, viewer);
    await gotoReady(page, "/admin/safety/dials");
    await expect(page.getByTestId("safety-dials")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("safety-dials-pagination-size").selectOption("100");
    await expect(page.getByTestId("safety-dials-read-only")).toHaveText(
      en["admin.safety.dials.readOnly"],
    );

    const markets = overview.switches.markets.map((market) => market.country);
    const expected = expectedDialRows(dials, markets);
    await expect(page.getByTestId("safety-dials-pagination-range")).toHaveText(
      `${expected.length === 0 ? 0 : 1}–${expected.length} ${en["prim.table.of"]} ${expected.length}`,
    );
    for (const row of expected) {
      const own = dials.some((entry) => entry.dial === row.dial && entry.country === row.country);
      const id = `safety-dial-${row.dial}-${row.country ?? "site"}`;
      const drawn = page.getByTestId(twinId(page, id));
      await expect(drawn).toBeVisible();
      const words = ownValue(DIAL_WORDS, row.dial);
      await expect(drawn).toContainText(words === undefined ? row.dial : en[words.name]);
      const market =
        row.country === null
          ? en["admin.safety.dials.wholeSite"]
          : formatCountryName(row.country, "en");
      await expect(drawn).toContainText(
        own && row.country !== null ? fill(en["admin.safety.dials.marketOwn"], { market }) : market,
      );
      if (!own) await expect(drawn).toContainText(en["admin.safety.dials.followsSite"]);
      await expect(drawn).toContainText(
        en[row.sealed ? "admin.safety.dials.sealed" : "admin.safety.dials.unsealed"],
      );
      await expect(
        page.getByTestId(`safety-dial-actions-${row.dial}-${row.country ?? "site"}-edit`),
      ).toHaveCount(0);

      const value = page.getByTestId(`safety-dial-value-${row.dial}-${row.country ?? "site"}`);
      if (!row.sealed) {
        await expect(value).toHaveText(en["admin.safety.dials.unset"]);
      } else if (row.set !== undefined) {
        await expect(value).toHaveText(
          en[row.set ? "admin.safety.dials.set" : "admin.safety.dials.unset"],
        );
      } else if (row.is_switch) {
        await expect(value).toHaveText(
          en[row.value === 1 ? "admin.safety.overview.on" : "admin.safety.overview.off"],
        );
      } else {
        expect(typeof row.value, `ASF-3: ${row.dial} has a number`).toBe("number");
        expect(typeof row.floor, `ASF-3: ${row.dial} has a floor`).toBe("number");
        expect(typeof row.ceiling, `ASF-3: ${row.dial} has a ceiling`).toBe("number");
        if (row.value === undefined || row.floor === undefined || row.ceiling === undefined) {
          throw new Error(`[e2e:asf] ${row.dial} lacks its sealed numbers`);
        }
        await expect(value).toHaveText(formatNumber(row.value, "en", "exact"));
        await expect(drawn).toContainText(
          fill(en["admin.safety.dials.sealedLimits"], {
            lowest: formatNumber(row.floor, "en", "exact"),
            highest: formatNumber(row.ceiling, "en", "exact"),
          }),
        );
      }
    }

    for (const privateRow of holderDials.filter((row) => row.private)) {
      const viewerRow = dials.find(
        (row) => row.dial === privateRow.dial && row.country === privateRow.country,
      );
      expect(viewerRow, `ASF-3: the viewer's ${privateRow.dial} answer`).toBeDefined();
      expect(viewerRow).not.toHaveProperty("value");
      expect(viewerRow).not.toHaveProperty("floor");
      expect(viewerRow).not.toHaveProperty("ceiling");
      const drawn = page.getByTestId(
        twinId(page, `safety-dial-${privateRow.dial}-${privateRow.country ?? "site"}`),
      );
      for (const value of [privateRow.value, privateRow.floor, privateRow.ceiling]) {
        if (value !== undefined) {
          await expect(drawn).not.toContainText(formatNumber(value, "en", "exact"));
        }
      }
    }
  });

  test(
    "ASF-4 Policy reads named codes, then adds a run-named retired scratch code, changes its kind and reads it back",
    { tag: "@global-state" },
    async ({ page }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description: "the policy list is read by every market's screening",
      });
      const account = await leaseUser();
      await grantScratchRole(
        account.id,
        [
          ["screening", "view"],
          ["screening", "policy"],
        ],
        roles,
      );
      const reader = await asStaff(account);
      const { secret } = await signInStaff(page, account);
      const run =
        RUN.toLowerCase()
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 6) || "run";
      const project = testInfo.project.name.toLowerCase().replace(/[^a-z0-9_]/g, "");
      const code = `e2e_asf_4_${run}_${testInfo.workerIndex}_${project}_${rand()}`;
      policyCodes.push(code);

      const readPolicy = async (): Promise<PolicyAnswer[]> => {
        const answered = await reader.rpc("admin_screening_policy");
        expect(answered.error, "ASF-4: the writer's policy door").toBeNull();
        return answered.data as PolicyAnswer[];
      };
      const before = await readPolicy();
      await gotoReady(page, "/admin/safety/policy");
      await expect(page.getByTestId("safety-policy")).toBeVisible({ timeout: 20_000 });
      await page.getByTestId("safety-policy-pagination-size").selectOption("100");
      for (const row of before) {
        const words = ownValue(POLICY_WORDS, row.code);
        await expect(page.getByTestId(twinId(page, `safety-policy-${row.code}`))).toContainText(
          words === undefined ? row.code : en[words],
        );
      }

      await page.getByTestId("safety-policy-add").click();
      const editor = page.getByTestId("safety-policy-editor");
      await editor.getByTestId("safety-policy-editor-code").fill(code);
      await expect(editor.getByTestId("safety-policy-editor-kind")).toHaveValue("rule");
      await editor.getByTestId("safety-policy-editor-active").click();
      await expect(editor.getByTestId("safety-policy-editor-active")).not.toBeChecked();
      await editor.getByTestId("safety-policy-editor-reason").fill("e2e ASF-4 scratch code");
      await editor.getByTestId("safety-policy-editor-go").click();
      await stepUpIfPrompted(page, secret);
      await expect(editor).toHaveCount(0, { timeout: 20_000 });
      await expect(page.getByTestId("safety-policy-notice")).toHaveText(
        en["admin.safety.policy.done"],
      );
      const added = (await readPolicy()).find((row) => row.code === code);
      expect(added).toMatchObject({ code, kind: "rule", country: null, active: false });
      const addedRow = page.getByTestId(twinId(page, `safety-policy-${code}`));
      await expect(addedRow).toContainText(en["admin.safety.policy.kind.rule"]);
      await expect(addedRow).toContainText(en["admin.safety.policy.retired"]);

      await page.getByTestId(`safety-policy-actions-${code}-edit`).click();
      const edit = page.getByTestId(`safety-policy-edit-${code}`);
      await edit.getByTestId(`safety-policy-edit-${code}-kind`).selectOption("fixable");
      await edit.getByTestId(`safety-policy-edit-${code}-reason`).fill("e2e ASF-4 kind change");
      await edit.getByTestId(`safety-policy-edit-${code}-go`).click();
      await stepUpIfPrompted(page, secret);
      await expect(edit).toHaveCount(0, { timeout: 20_000 });
      const changed = (await readPolicy()).find((row) => row.code === code);
      expect(changed).toMatchObject({ code, kind: "fixable", country: null, active: false });
      await expect(page.getByTestId(twinId(page, `safety-policy-${code}`))).toContainText(
        en["admin.safety.policy.kind.fixable"],
      );

      await page.getByTestId(`safety-policy-actions-${code}-edit`).click();
      const reopened = page.getByTestId(`safety-policy-edit-${code}`);
      await expect(reopened.getByTestId(`safety-policy-edit-${code}-kind`)).toHaveValue("fixable");
      await expect(reopened.getByTestId(`safety-policy-edit-${code}-active`)).not.toBeChecked();
      await reopened.getByTestId(`safety-policy-edit-${code}-cancel`).click();
    },
  );

  test(
    "ASF-5 a stop-only staff member opens Emergency stop from the menu, gets no tabs and sees the real closed count",
    { tag: "@global-state" },
    async ({ page }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description:
          "the stop sets to 0 every switch row that is on, including other tests' scratch markets' rows",
      });
      const account = await leaseUser();
      await grantScratchRole(account.id, [["screening", "stop"]], roles);
      const { secret } = await signInStaff(page, account);
      await gotoReady(page, "/admin");
      const menu = await openRailScope(page);
      if (menuIsOverlay(page)) {
        await menu.getByTestId("rail-item-ad-safetyStop").click();
      } else {
        await menu.getByTestId("admin-group-services").hover();
        const panel = page.getByTestId("submenu-panel");
        await expect(panel.getByTestId("rail-item-ad-safetyStop")).toBeVisible({ timeout: 15_000 });
        await settled(page);
        await panel.getByTestId("rail-item-ad-safetyStop").click();
      }
      await expect(page).toHaveURL(/\/admin\/safety-stop$/);
      await waitForHydration(page);
      await expect(page.getByTestId("admin-section-safety-stop")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("safety-tabs")).toHaveCount(0);
      await expect(page.getByTestId("safety-stop-markets")).toHaveCount(0);

      await page.getByTestId("safety-stop-open-confirm").click();
      const confirmation = page.getByTestId("safety-stop-confirm");
      await confirmation.getByTestId("safety-stop-confirm-reason").fill("e2e ASF-5 stop");
      const answered = page.waitForResponse(
        (response) =>
          response.url().includes("/rest/v1/rpc/admin_stop_screening") &&
          response.request().method() === "POST",
        { timeout: 20_000 },
      );
      await confirmation.getByTestId("safety-stop-confirm-go").click();
      await stepUpIfPrompted(page, secret);
      const response = await answered;
      expect(response.status(), "ASF-5: the stop door's transport").toBe(200);
      const stopped = doorAnswer(
        { data: await response.json(), error: null },
        "admin_stop_screening",
      );
      const closed = stopped["closed"];
      expect(typeof closed, "ASF-5: closed is a JSON number").toBe("number");
      if (typeof closed !== "number")
        throw new Error("[e2e:asf] the stop's closed is not a number");
      const notice = page.getByTestId("safety-stop-notice");
      if (closed === 0) {
        await expect(notice).toHaveText(en["admin.safety.stop.done.none"]);
        await expect(page.getByTestId("safety-stop-waiting")).toHaveCount(0);
      } else {
        await expect(notice).toHaveText(
          fill(
            en[
              closed === 1
                ? "admin.safety.stop.done.closed.one"
                : "admin.safety.stop.done.closed.other"
            ],
            { count: formatNumber(closed, "en") },
          ),
        );
        await expect(page.getByTestId("safety-stop-waiting")).toHaveText(
          en["admin.safety.stop.done.waiting"],
        );
      }
      await expect(confirmation).toHaveCount(0);
    },
  );
});
